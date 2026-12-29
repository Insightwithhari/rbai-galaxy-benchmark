#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) {
    console.error('usage: node scripts/galaxy-bench/engine-pattern.mjs <run folder>');
    process.exit(2);
}
const BASE_URL = (process.env.BASE_URL || 'https://rbai.thedreamlabinnovations.com').replace(/\/+$/, '');
const KEY = process.env.RBAI_API_KEY;
if (!KEY) {
    console.error('RBAI_API_KEY is not set');
    process.exit(2);
}
const READ_TOOLS = new Set(['galaxy_list_jobs', 'galaxy_show_job', 'galaxy_show_dataset', 'galaxy_show_collection', 'galaxy_show_history',
    'galaxy_get_history_status', 'galaxy_list_history_contents', 'galaxy_get_dataset_text', 'galaxy_show_invocation',
    'galaxy_get_invocation_summary', 'galaxy_get_job_stderr', 'galaxy_download_dataset', 'earlier_results']);
const UPLOADS = new Set(['galaxy_upload_from_url', 'galaxy_upload_collection']);
const BLOCKING_S = 5;
const usedUp = (note) => /waiting time for this turn is used up|time this turn may spend waiting is used up/i.test(String(note || ''));
const results = JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8'));
const rows = results.results || [];
async function storedChat(sessionId) {
    const r = await fetch(`${BASE_URL}/api/workspace/chats/${encodeURIComponent(sessionId)}`, { headers: { authorization: `Bearer ${KEY}`, accept: 'application/json' } });
    if (!r.ok)
        throw new Error(`the chat answered HTTP ${r.status}`);
    return r.json();
}
const outputOf = (o) => {
    if (!o || typeof o !== 'object')
        return null;
    if (o.data && typeof o.data === 'object')
        return o.data;
    const t = Array.isArray(o.content) ? o.content.find((c) => c?.type === 'text')?.text : null;
    if (typeof t === 'string') {
        try {
            return JSON.parse(t);
        }
        catch {
            return null;
        }
    }
    return o;
};
const fileOf = (url) => { try {
    return decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).filter((s) => s !== 'content').at(-1) || url);
}
catch {
    return String(url);
} };
const toolOf = (id) => { const p = String(id || '').split('/'); return p.length > 2 ? p.at(-2) : String(id || ''); };
const jobsIn = (out) => {
    const d = outputOf(out);
    const list = Array.isArray(d?.jobs) ? d.jobs.map((j) => j?.id).filter(Boolean) : [];
    return list.length ? list : [...String(JSON.stringify(out ?? '')).matchAll(/job ([0-9a-f]{16,32})/g)].map((m) => m[1]);
};
function streamOf(file) {
    const out = { calls: 0, failed: 0, waits: { calls: 0, blocking: 0, blockedS: 0, answeredAtOnce: 0, failed: 0 }, afterBudget: { readCalls: 0, byTool: {} }, uploads: [], runs: [] };
    if (!existsSync(file))
        return null;
    const calls = new Map();
    let spent = false;
    const firstUpload = new Map();
    const firstRun = new Map();
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
        if (!line.trim())
            continue;
        let e;
        try {
            e = JSON.parse(line);
        }
        catch {
            continue;
        }
        if (e.type === 'tool-call') {
            out.calls += 1;
            calls.set(e.toolCallId, { tool: e.toolName, input: e.input || {}, spent });
            if (spent && READ_TOOLS.has(e.toolName)) {
                out.afterBudget.readCalls += 1;
                out.afterBudget.byTool[e.toolName] = (out.afterBudget.byTool[e.toolName] || 0) + 1;
            }
        }
        else if (e.type === 'tool-result') {
            const c = calls.get(e.toolCallId) || { tool: e.toolName, input: {} };
            if (!e.ok)
                out.failed += 1;
            if (c.tool === 'galaxy_wait') {
                out.waits.calls += 1;
                const d = outputOf(e.output);
                if (!e.ok || !d) {
                    out.waits.failed += 1;
                    continue;
                }
                const s = Number.isFinite(Number(d.waited_seconds)) ? Number(d.waited_seconds) : (Number(e.durationMs) || 0) / 1000;
                if (s >= BLOCKING_S) {
                    out.waits.blocking += 1;
                    out.waits.blockedS += s;
                }
                if (usedUp(d.note)) {
                    spent = true;
                    if (s < BLOCKING_S)
                        out.waits.answeredAtOnce += 1;
                }
            }
            else if (UPLOADS.has(c.tool) && e.ok) {
                const urls = c.tool === 'galaxy_upload_from_url' ? [c.input.url] : (c.input.elements || []).map((x) => x?.url);
                const jobs = jobsIn(e.output);
                for (const u of urls.filter(Boolean)) {
                    const f = fileOf(u);
                    if (firstUpload.has(f))
                        out.uploads.push({ file: f, firstJob: firstUpload.get(f), againJob: jobs[0] || null, url: u });
                    else
                        firstUpload.set(f, jobs[0] || null);
                }
            }
            else if (c.tool === 'galaxy_run_tool' && e.ok) {
                const t = toolOf(c.input.tool_id);
                const jobs = jobsIn(e.output);
                if (firstRun.has(t))
                    out.runs.push({ tool: t, firstJob: firstRun.get(t), againJob: jobs[0] || null, jobs: jobs.length });
                else
                    firstRun.set(t, jobs[0] || null);
            }
        }
    }
    return out;
}
function stepsOf(parts = []) {
    const steps = [];
    let cur = null;
    let spent = false;
    for (const p of parts) {
        if (p?.type === 'step-start') {
            cur = { tools: [], spent };
            steps.push(cur);
            continue;
        }
        const name = typeof p?.type === 'string' && p.type.startsWith('tool-') ? p.type.slice(5) : null;
        if (!name)
            continue;
        if (!cur) {
            cur = { tools: [], spent };
            steps.push(cur);
        }
        cur.tools.push(name);
        if (name === 'galaxy_wait' && usedUp(outputOf(p.output)?.note))
            spent = true;
    }
    const polling = steps.filter((s) => s.spent && s.tools.length > 0 && s.tools.every((t) => t === 'galaxy_wait' || READ_TOOLS.has(t))).length;
    return { stored: steps.length, withTools: steps.filter((s) => s.tools.length).length, pollingAfterBudget: polling };
}
function partsWaits(parts = []) {
    const w = { calls: 0, blocking: 0, blockedS: 0, answeredAtOnce: 0, readCalls: 0 };
    for (const p of parts) {
        const name = typeof p?.type === 'string' && p.type.startsWith('tool-') ? p.type.slice(5) : null;
        if (!name)
            continue;
        if (READ_TOOLS.has(name))
            w.readCalls += 1;
        if (name !== 'galaxy_wait')
            continue;
        w.calls += 1;
        const d = outputOf(p.output);
        const s = Number(d?.waited_seconds) || 0;
        if (s >= BLOCKING_S) {
            w.blocking += 1;
            w.blockedS += s;
        }
        if (usedUp(d?.note) && s < BLOCKING_S)
            w.answeredAtOnce += 1;
    }
    return w;
}
const out = [];
for (const row of rows) {
    if (!row.sessionId)
        continue;
    const tpc = row.credits > 0 && row.creditTokens ? ((row.creditTokens.turn || 0) + (row.creditTokens.afterTurn || 0)) / row.credits : 1000;
    const base = join(dir, `${row.key.replace(':', '-')}${row.pair ? `.${row.engine}` : ''}`);
    const turns = [streamOf(`${base}.events.jsonl`), streamOf(`${base}.events-2.jsonl`)].filter(Boolean);
    let chat = null;
    let chatError = null;
    try {
        chat = await storedChat(row.sessionId);
    }
    catch (e) {
        chatError = e.message;
    }
    const msgs = Array.isArray(chat?.messages) ? chat.messages : [];
    const answerIds = (row.turns?.length ? row.turns.map((t) => t.answerId) : [row.answerId]).filter(Boolean);
    const answers = answerIds.map((id) => msgs.find((m) => m.id === id)).filter(Boolean);
    const lastAt = Math.max(-1, ...answerIds.map((id) => msgs.findIndex((m) => m.id === id)));
    const after = lastAt >= 0 ? msgs.slice(lastAt + 1) : [];
    const credit = (m) => (Number(m?.metadata?.tokenUsage?.creditTokens) || 0) / tpc;
    const usage = (m) => m?.metadata?.tokenUsage || {};
    const jt = new Map((row.jobTimes || []).map((j) => [j.id, j]));
    const unfinishedThen = (x) => {
        const a = jt.get(x.firstJob);
        const b = jt.get(x.againJob);
        if (!a || !b || !b.created)
            return null;
        return !a.ended || Date.parse(a.ended) > Date.parse(b.created);
    };
    const resub = (list) => list.map((x) => ({ ...x, firstUnfinishedWhenAgain: unfinishedThen(x) }));
    const eventTurns = after.filter((m) => /^galaxy-ai-|^agent-/.test(String(m.id)) && m.author !== 'user').map((m) => ({
        id: m.id, credits: credit(m), steps: m.metadata?.steps ?? null, status: m.metadata?.status ?? null,
        firstTextS: m.metadata?.firstTextMs != null ? Math.round(m.metadata.firstTextMs / 1000) : null,
        latencyS: m.metadata?.totalLatencyMs != null ? Math.round(m.metadata.totalLatencyMs / 1000) : null,
        promptTokens: usage(m).promptTokens ?? null, cachedTokens: usage(m).cachedTokens ?? null,
        ...partsWaits(m.parts),
    }));
    const eventLines = after.filter((m) => /^event-/.test(String(m.id)));
    const heals = after.filter((m) => /^heal-.+-\d+$/.test(String(m.id))).map((m) => ({ id: m.id, credits: credit(m) }));
    const steps = answers.map((m) => stepsOf(m.parts));
    out.push({
        key: row.key, engine: row.engine ?? null, pair: row.pair?.n ?? null, sessionId: row.sessionId, verdict: row.verdict ?? null, pairCounts: row.pairCounts ?? null,
        turn: {
            credits: answers.reduce((s, m) => s + credit(m), 0),
            steps: answers.reduce((s, m) => s + (Number(m.metadata?.steps) || 0), 0),
            promptTokens: answers.reduce((s, m) => s + (Number(usage(m).promptTokens) || 0), 0),
            cachedTokens: answers.reduce((s, m) => s + (Number(usage(m).cachedTokens) || 0), 0),
            completionTokens: answers.reduce((s, m) => s + (Number(usage(m).completionTokens) || 0), 0),
            reasoningTokens: answers.reduce((s, m) => s + (Number(usage(m).reasoningTokens) || 0), 0),
            latencyS: Math.round(answers.reduce((s, m) => s + (Number(m.metadata?.totalLatencyMs) || 0), 0) / 1000),
            status: answers.map((m) => m.metadata?.status ?? null),
            calls: turns.reduce((s, t) => s + t.calls, 0), failedCalls: turns.reduce((s, t) => s + t.failed, 0),
            storedSteps: steps.reduce((s, x) => s + x.stored, 0), pollingStepsAfterBudget: steps.reduce((s, x) => s + x.pollingAfterBudget, 0),
        },
        waits: turns.reduce((s, t) => ({ calls: s.calls + t.waits.calls, blocking: s.blocking + t.waits.blocking, blockedS: s.blockedS + t.waits.blockedS, answeredAtOnce: s.answeredAtOnce + t.waits.answeredAtOnce, failed: s.failed + t.waits.failed }), { calls: 0, blocking: 0, blockedS: 0, answeredAtOnce: 0, failed: 0 }),
        readCallsAfterBudget: turns.reduce((s, t) => s + t.afterBudget.readCalls, 0),
        readCallsAfterBudgetByTool: turns.reduce((s, t) => { for (const [k, n] of Object.entries(t.afterBudget.byTool))
            s[k] = (s[k] || 0) + n; return s; }, {}),
        uploadedAgain: resub(turns.flatMap((t) => t.uploads)),
        toolRunAgain: resub(turns.flatMap((t) => t.runs)),
        eventTurns, eventLines: eventLines.length, eventLinesWithoutReply: eventLines.filter((m) => m.specialistEvent?.noReply).length,
        eventTurnsWaitingInside: eventTurns.filter((t) => t.blocking > 0).length,
        heals,
        afterTurnCredits: eventTurns.reduce((s, t) => s + t.credits, 0) + heals.reduce((s, h) => s + h.credits, 0),
        chatError,
    });
}
writeFileSync(join(dir, 'engine-pattern.json'), JSON.stringify({ of: join(dir, 'results.json'), readAt: new Date().toISOString(), blockingSeconds: BLOCKING_S, rows: out }, null, 2));
const f1 = (n) => (Number.isFinite(n) ? n.toFixed(1) : '');
console.log('| Case | Half | Turn credits | Steps | Calls | Waits (blocking, s) | Answered at once | Reads after the budget | Polling steps | Uploaded again | Tool runs again | Event turns (credits) | Waiting inside | No reply | Heal credits |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of out) {
    console.log(`| ${r.key} | ${r.engine ?? ''} | ${f1(r.turn.credits)} | ${r.turn.steps} | ${r.turn.calls} | ${r.waits.calls} (${r.waits.blocking}, ${Math.round(r.waits.blockedS)}) | ${r.waits.answeredAtOnce} | ${r.readCallsAfterBudget} | ${r.turn.pollingStepsAfterBudget} of ${r.turn.storedSteps} | ${r.uploadedAgain.length} | ${r.toolRunAgain.length} | ${r.eventTurns.length} (${r.eventTurns.map((t) => f1(t.credits)).join(', ')}) | ${r.eventTurnsWaitingInside} | ${r.eventLinesWithoutReply} | ${f1(r.heals.reduce((s, h) => s + h.credits, 0))} |`);
}
console.log(`\nwritten: ${join(dir, 'engine-pattern.json')}`);
