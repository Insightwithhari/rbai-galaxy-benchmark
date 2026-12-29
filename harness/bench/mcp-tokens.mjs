#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
const USD_PER_CREDIT = 0.0002754;
const TOKENS_PER_CREDIT = 1000;
const LUNA = { model: 'gpt-6-luna', input: 0.10, cachedInput: 0.01, cacheWrite: 0.125, output: 0.50 };
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const COUNTED = ['steps', 'inputTokens', 'cachedInputTokens', 'uncachedInputTokens', 'cacheWriteTokens', 'outputTokens', 'reasoningTokens', 'usd'];
function sum(replies) {
    const s = { replies: replies.length };
    for (const f of COUNTED)
        s[f] = replies.reduce((t, r) => t + num(r[f]), 0);
    return {
        replies: s.replies, steps: s.steps, inputTokens: s.inputTokens, cachedInputTokens: s.cachedInputTokens, uncachedInputTokens: s.uncachedInputTokens,
        cacheWriteTokensDerived: null, cacheWriteTokens: s.cacheWriteTokens, outputTokens: s.outputTokens, reasoningTokens: s.reasoningTokens,
        creditTokens: null, credits: null, usd: s.usd, cacheWriteUnknownReplies: replies.filter((r) => r.estimatedRequests > 0).length,
    };
}
function turnReply(row, t, i, dueMs, effort) {
    const u = t.usage || {};
    const input = num(u.inputTokens);
    const cached = num(u.cachedInputTokens);
    const at = Date.parse(t.endedAt || '') || null;
    return {
        id: `${row.key} turn ${i + 1}`, kind: 'turn', messageKind: null, author: 'assistant', at: at ? new Date(at).toISOString() : null,
        byDeadline: at !== null && Number.isFinite(dueMs) ? at <= dueMs : null, model: t.model ?? null, thinkingEffort: effort, steps: num(t.steps),
        inputTokens: input, cachedInputTokens: cached, uncachedInputTokens: input - cached,
        cacheWriteTokensDerived: null, cacheWriteWhyNull: 'measured', cacheWriteTokens: num(u.cacheWriteTokens),
        outputTokens: num(u.outputTokens), reasoningTokens: num(u.reasoningTokens), creditTokens: null, usd: num(t.usd),
        estimatedRequests: Array.isArray(t.estimated) ? t.estimated.length : 0,
    };
}
const SOURCES = {
    'galaxy-mcp': 'results.json: each turn\'s summed usage from the model endpoint\'s response.completed events (galaxy-bench/mcp-arm.mjs runTurn); no chat',
    'galaxy-builtin': 'results.json: each turn\'s summed usage from the model endpoint\'s response.completed events (galaxy-bench/mcp-arm.mjs runTurn, with Galaxy\'s built-in MCP server); no chat',
    orbit: 'results.json: each turn\'s summed usage from the usage Pi recorded for each model response in Orbit\'s session (galaxy-bench/orbit-arm.mjs), the welcome turn in the first turn; no chat',
};
const f0 = (n) => Math.round(n).toLocaleString('en-US');
const usd4 = (n) => `$${n.toFixed(4)}`;
for (const f of process.argv.slice(2)) {
    const r = JSON.parse(readFileSync(f, 'utf8'));
    if (!SOURCES[r.arm]) {
        console.error(`${f} is not a run of ${Object.keys(SOURCES).join(', ')} (arm ${r.arm}); bench/tokens.mjs reads the engine arm`);
        process.exitCode = 2;
        continue;
    }
    const effort = r.mcpArm?.request?.effort ?? r.mcpArm?.thinking ?? null;
    const rows = [];
    for (const y of r.results) {
        if (!y.turns?.length) {
            rows.push({ key: y.key, engine: y.engine ?? null, pair: null, sessionId: null, notRead: y.setupError ? `no turn ran: its setup failed (${y.setupError.split('\n')[0].slice(0, 200)})` : 'no turn ran' });
            continue;
        }
        const dueMs = Date.parse(y.deadline || '');
        const replies = y.turns.map((t, i) => turnReply(y, t, i, dueMs, effort));
        rows.push({
            key: y.key, tier: y.tier, engine: y.engine ?? null, pair: null, sessionId: null, verdict: y.verdict ?? null, deadline: y.deadline ?? null,
            cutAt: Number.isFinite(dueMs) ? new Date(dueMs).toISOString() : null, cutIs: 'deadline', harnessCreditTokens: null,
            folded: false, messages: null, answersFound: replies.length, answersExpected: y.turns.length,
            turn: sum(replies), eventsByDeadline: sum([]), eventsAfterDeadline: sum([]), all: sum(replies), byDeadline: sum(replies.filter((q) => q.byDeadline !== false)), replies,
        });
    }
    const read = rows.filter((x) => !x.notRead);
    const all = read.flatMap((x) => x.replies);
    const totals = { runs: rows.length, read: read.length, turn: sum(all), eventsByDeadline: sum([]), eventsAfterDeadline: sum([]), all: sum(all) };
    const out = {
        of: f, label: r.label, engine: r.engine, readAt: new Date().toISOString(),
        source: SOURCES[r.arm],
        prices: { ...LUNA, usdPerCredit: USD_PER_CREDIT, tokensPerCredit: TOKENS_PER_CREDIT, from: 'RBAi\'s price table for GPT-6 Luna' },
        cacheWriteRounding: 0, totals, rows, extras: [],
    };
    const file = join(dirname(f), 'tokens.json');
    writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
    console.log(`\n${f} (${r.label}), into ${file}`);
    console.log('| Run | Turns | Steps | Input | Cached input | Cache writes (measured) | Output | Reasoning | List cost |');
    console.log('|---|---|---|---|---|---|---|---|---|');
    for (const x of rows) {
        if (x.notRead) {
            console.log(`| ${x.key} | ${x.notRead} | | | | | | | |`);
            continue;
        }
        const a = x.all;
        console.log(`| ${x.key} | ${a.replies} | ${a.steps} | ${f0(a.inputTokens)} | ${f0(a.cachedInputTokens)} | ${f0(a.cacheWriteTokens)} | ${f0(a.outputTokens)} | ${f0(a.reasoningTokens)} | ${usd4(a.usd)} |`);
    }
    const t = totals.all;
    console.log(`| all ${read.length} of ${rows.length} | ${t.replies} | ${t.steps} | ${f0(t.inputTokens)} | ${f0(t.cachedInputTokens)} | ${f0(t.cacheWriteTokens)} | ${f0(t.outputTokens)} | ${f0(t.reasoningTokens)} | ${usd4(t.usd)} |`);
}
