import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { costAtRates, emptyUsage, LUNA_RATES } from './mcp-arm.mjs';
export const ORBIT_DIR = process.env.ORBIT_ARM_DIR || '<home>\\orbit-arm';
const PKG = join(ORBIT_DIR, 'node_modules', '@galaxyproject', 'orbit');
const PI_AGENT_PKG = join(ORBIT_DIR, 'node_modules', '@earendil-works', 'pi-coding-agent');
const PI_AI_PKG = join(ORBIT_DIR, 'node_modules', '@earendil-works', 'pi-ai');
export const PROVIDER = 'azure';
export const MODEL = 'gpt-6-luna';
export const GO_AHEAD = 'Yes, go ahead.';
const START_TIMEOUT_MS = 10 * 60_000;
const GREETING_BEGIN_MS = 30_000;
const GREETING_END_MS = 5 * 60_000;
const LOCAL_TOOLS = new Set(['bash', 'powershell', 'read', 'write', 'edit', 'grep', 'find', 'ls']);
const sha256 = (t) => createHash('sha256').update(t).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const agentDirOf = (runDir) => join(ORBIT_DIR, 'pi-agent', basename(runDir));
export const resourceBaseUrlOf = (lunaUrl) => `https://${new URL(lunaUrl).hostname.split('.')[0]}.openai.azure.com`;
function lunaCatalogEntry() {
    return readJson(join(PI_AI_PKG, 'dist', 'providers', 'data', 'azure.json'))['azure-openai-responses']['chat:gpt-6-luna'];
}
export async function orbitArmSetup({ runDir, galaxyUrl, effort, concurrency }) {
    const orbit = readJson(join(PKG, 'package.json'));
    const model = lunaCatalogEntry();
    mkdirSync(agentDirOf(runDir), { recursive: true });
    return {
        orbitVersion: orbit.version, orbitGitHead: orbit.gitHead ?? null, orbitPackage: '@galaxyproject/orbit',
        piCodingAgent: readJson(join(PI_AGENT_PKG, 'package.json')).version, piAi: readJson(join(PI_AI_PKG, 'package.json')).version,
        node: process.version, galaxyUrl,
        provider: PROVIDER, model: MODEL, thinking: effort, api: model.api, modelEntry: model,
        endpoint: 'the resource\'s own Azure OpenAI endpoint, https://<resource>.openai.azure.com/openai/v1 (AZURE_OPENAI_BASE_URL), the same resource and deployment as the other arms',
        started: `node ${join('@galaxyproject', 'orbit', 'bin', 'orbit.js')} --mode rpc --provider ${PROVIDER} --model ${MODEL} --thinking ${effort} --no-update-check`,
        localShell: 'off (ORBIT_LOCAL_SHELL, as Orbit\'s Windows desktop sets it)', localExec: 'on (ORBIT_LOCAL_EXEC)',
        galaxyCredentials: 'GALAXY_URL and GALAXY_API_KEY in Orbit\'s environment',
        replies: { proposal: '/approve <proposal-id>', plan: GO_AHEAD, parameters: GO_AHEAD, dialogs: 'the approving option' },
        toolsSha256: sha256(JSON.stringify([orbit.version, orbit.gitHead, model])), systemPromptSha256: null,
        rates: LUNA_RATES, concurrency,
    };
}
function sessionFileFor(dir, marker) {
    if (!existsSync(dir))
        return null;
    let best = null;
    for (const name of readdirSync(dir)) {
        const sub = join(dir, name);
        if (!name.includes(marker) || !statSync(sub).isDirectory())
            continue;
        for (const f of readdirSync(sub)) {
            const p = join(sub, f);
            const st = statSync(p);
            if (f.endsWith('.jsonl') && (!best || st.mtimeMs > best.mtimeMs))
                best = { p, mtimeMs: st.mtimeMs };
        }
    }
    return best?.p ?? null;
}
function newestNamed(dir, name) {
    if (!existsSync(dir))
        return null;
    let best = null;
    const walk = (d) => {
        for (const n of readdirSync(d)) {
            const p = join(d, n);
            const st = statSync(p);
            if (st.isDirectory()) {
                if (n !== '.git')
                    walk(p);
            }
            else if (n === name && (!best || st.mtimeMs > best.mtimeMs))
                best = { p, mtimeMs: st.mtimeMs };
        }
    };
    walk(dir);
    return best?.p ?? null;
}
const textOf = (m) => (Array.isArray(m?.content) ? m.content.filter((c) => c?.type === 'text').map((c) => c.text || '').join('') : typeof m?.content === 'string' ? m.content : '');
const usageOfPi = (u) => ({
    inputTokens: (Number(u?.input) || 0) + (Number(u?.cacheRead) || 0) + (Number(u?.cacheWrite) || 0),
    cachedInputTokens: Number(u?.cacheRead) || 0,
    cacheWriteTokens: Number(u?.cacheWrite) || 0,
    outputTokens: Number(u?.output) || 0,
    reasoningTokens: Number(u?.reasoning) || 0,
});
const addUsage = (a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] || 0)]));
const approvingOption = (options = []) => options.find((o) => /^(allow|approve|yes|ok|continue|proceed|trust)/i.test(String(o))) ?? options[0];
function slim(rec, seenSystem) {
    if (rec.type === 'agent_end')
        return { type: rec.type, willRetry: rec.willRetry ?? null, messages: Array.isArray(rec.messages) ? rec.messages.length : null };
    if (rec.type === 'turn_end')
        return { type: rec.type, stopReason: rec.message?.stopReason ?? null, toolResults: Array.isArray(rec.toolResults) ? rec.toolResults.length : null };
    if ((rec.type === 'message_start' || rec.type === 'message_end') && rec.message?.role === 'system') {
        const hash = sha256(JSON.stringify(rec.message));
        if (seenSystem.has(hash))
            return { type: rec.type, message: { role: 'system', sha256: hash, sameAsEarlier: true } };
        seenSystem.add(hash);
        return { ...rec, message: { ...rec.message, sha256: hash } };
    }
    if (rec.type === 'message_start' && rec.message?.role === 'assistant')
        return { type: rec.type, message: { role: 'assistant' } };
    if (rec.type === 'message_end' && rec.message?.role === 'assistant' && Array.isArray(rec.message.content)) {
        const content = rec.message.content.map((c) => (c?.type === 'thinking' && c.thinkingSignature ? { ...c, thinkingSignature: { chars: String(c.thinkingSignature).length } } : c));
        return { ...rec, message: { ...rec.message, content } };
    }
    return rec;
}
export async function openOrbitSession({ key, runDir, galaxyUrl, galaxyKey, luna, effort, scrub }) {
    const safe = key.replace(/[^a-z0-9]+/gi, '-');
    const folder = `${safe}-${Date.now()}`;
    const cwd = join(ORBIT_DIR, 'runs', basename(runDir), folder);
    mkdirSync(cwd, { recursive: true });
    const agentDir = agentDirOf(runDir);
    mkdirSync(agentDir, { recursive: true });
    const env = { ...process.env };
    for (const name of ['LUNA_URL', 'LUNA_KEY', 'RBAI_API_KEY', 'RBAI_EMAIL', 'RBAI_PASSWORD', 'BASE_URL'])
        delete env[name];
    Object.assign(env, {
        PI_CODING_AGENT_DIR: agentDir, GALAXY_URL: galaxyUrl, GALAXY_API_KEY: galaxyKey,
        AZURE_OPENAI_BASE_URL: resourceBaseUrlOf(luna.url), AZURE_OPENAI_API_KEY: luna.key,
        ORBIT_LOCAL_SHELL: 'off', ORBIT_LOCAL_EXEC: 'on',
    });
    const startedAt = Date.now();
    const proc = spawn(process.execPath, [join(PKG, 'bin', 'orbit.js'), '--mode', 'rpc', '--provider', PROVIDER, '--model', MODEL, '--thinking', effort, '--no-update-check'], { cwd, env, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    const s = { key, cwd, folder, agentDir, proc, scrub, runDir, listeners: new Set(), pending: new Map(), stderrTail: '', exited: null, nextId: 1, approvalsAsked: [], onDialog: null, seenSystem: new Set(), startEvents: [] };
    proc.stderr.setEncoding('utf8');
    proc.stderr.on('data', (d) => { s.stderrTail = (s.stderrTail + d).slice(-40_000); });
    proc.on('exit', (code, signal) => { s.exited = { code, signal, at: Date.now() }; for (const l of s.listeners)
        l({ type: '__exit', code, signal }); });
    s.send = (obj) => { if (!s.exited)
        proc.stdin.write(`${JSON.stringify(obj)}\n`); };
    let buf = '';
    proc.stdout.setEncoding('utf8');
    proc.stdout.on('data', (d) => {
        buf += d;
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i).replace(/\r$/, '');
            buf = buf.slice(i + 1);
            if (!line.trim())
                continue;
            let rec;
            try {
                rec = JSON.parse(line);
            }
            catch {
                continue;
            }
            if (rec.type === 'response' && rec.id && s.pending.has(rec.id)) {
                s.pending.get(rec.id)(rec);
                s.pending.delete(rec.id);
            }
            if (rec.type === 'extension_ui_request' && ['select', 'confirm', 'input', 'editor'].includes(rec.method)) {
                const reply = rec.method === 'confirm' ? { confirmed: true } : rec.method === 'select' ? { value: approvingOption(rec.options) } : { cancelled: true };
                s.approvalsAsked.push({ at: new Date().toISOString(), kind: `dialog:${rec.method}`, title: rec.title ?? null, message: rec.message ?? null, options: rec.options ?? null, reply });
                s.send({ type: 'extension_ui_response', id: rec.id, ...reply });
                s.onDialog?.(rec);
            }
            for (const l of s.listeners)
                l(rec);
        }
    });
    s.request = (obj, timeoutMs = 120_000) => new Promise((resolve) => {
        const id = `h${s.nextId++}`;
        const timer = setTimeout(() => { s.pending.delete(id); resolve({ success: false, error: `no response in ${timeoutMs} ms` }); }, timeoutMs);
        s.pending.set(id, (r) => { clearTimeout(timer); resolve(r); });
        s.send({ ...obj, id });
    });
    s.mcp = {
        stderr: () => scrub(s.stderrTail),
        close: async () => {
            if (!s.exited) {
                try {
                    proc.stdin.end();
                }
                catch { }
            }
            for (let t = 0; t < 30 && !s.exited; t++)
                await sleep(500);
            if (!s.exited && proc.pid) {
                if (process.platform === 'win32')
                    spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { timeout: 30_000, windowsHide: true });
                else {
                    try {
                        proc.kill('SIGKILL');
                    }
                    catch { }
                }
            }
        },
    };
    const greeting = { began: false, settled: false, usd: 0, usage: emptyUsage(), steps: 0, text: '', error: null, ms: null };
    let greetingBegan;
    const began = new Promise((r) => { greetingBegan = r; });
    let greetingSettled;
    const settled = new Promise((r) => { greetingSettled = r; });
    const onStart = (rec) => {
        if (rec.type === '__exit') {
            greetingBegan();
            greetingSettled();
            return;
        }
        if (rec.type === 'message_update' || rec.type === 'tool_execution_update' || rec.type === 'response' || rec.type === 'extension_ui_request')
            return;
        s.startEvents.push({ at: new Date().toISOString(), phase: 'start', ...slim(rec, s.seenSystem) });
        if (rec.type === 'agent_start') {
            greeting.began = true;
            greeting.beganAt = Date.now();
            greetingBegan();
        }
        if (rec.type === 'message_end' && rec.message?.role === 'assistant') {
            const u = usageOfPi(rec.message.usage);
            greeting.steps += 1;
            greeting.usage = addUsage(greeting.usage, u);
            greeting.usd += costAtRates(LUNA_RATES, u);
            if (textOf(rec.message).trim())
                greeting.text = textOf(rec.message);
            if (rec.message.stopReason === 'error')
                greeting.error = String(rec.message.errorMessage || 'the model call failed').slice(0, 600);
        }
        if (rec.type === 'agent_settled') {
            greeting.settled = true;
            greeting.ms = Date.now() - (greeting.beganAt ?? Date.now());
            greetingSettled();
        }
    };
    s.listeners.add(onStart);
    const state = await s.request({ type: 'get_state' }, START_TIMEOUT_MS);
    if (!state.success) {
        s.listeners.delete(onStart);
        await s.mcp.close();
        throw new Error(`Orbit did not answer get_state (${state.error || 'failed'}); stderr: ${scrub(s.stderrTail).slice(-1_500)}`);
    }
    s.state = state.data;
    s.startMs = Date.now() - startedAt;
    await Promise.race([began, sleep(GREETING_BEGIN_MS)]);
    if (greeting.began)
        await Promise.race([settled, sleep(GREETING_END_MS)]);
    s.listeners.delete(onStart);
    s.greeting = { ...greeting, text: scrub(greeting.text), error: greeting.error ? scrub(greeting.error) : null };
    if (s.exited)
        throw new Error(`Orbit exited during its start (code ${s.exited.code}); stderr: ${scrub(s.stderrTail).slice(-1_500)}`);
    return s;
}
export async function orbitCase(s, prompt, { deadlineAt, spendStopUsd, logPrefix = '', followUp = null, galaxyDone = null, onCost = null, minimalUser = null }) {
    const log = (t) => console.log(`${logPrefix}${t}`);
    const userReplies = [];
    const replyAsUser = async (why) => {
        userReplies.push({ n: userReplies.length + 1, at: new Date().toISOString(), why, orbitWrote: String(lastRunText || answer || '').slice(-2000), reply: minimalUser.text });
        pausedForUser = null;
        quietSince = null;
        newTurn(minimalUser.text, 'minimal user');
        log(`replies as the minimal user (${userReplies.length} of ${minimalUser.max}): ${why}`);
        await sendPrompt(minimalUser.text, 'minimal user');
    };
    const mayReply = () => minimalUser && userReplies.length < minimalUser.max && Date.now() < deadlineAt;
    const QUIET_MS = 90_000;
    const historyIds = new Set();
    let idle = false;
    let quietSince = null;
    let pausedForUser = null;
    let checking = false;
    let lastStartAt = 0;
    let lastGalaxyCheck = null;
    let closedAt = null;
    let closedWhy = null;
    const events = [...s.startEvents];
    const approvalsAsked = s.approvalsAsked;
    const localToolCalls = [];
    const toolCalls = [];
    const toolErrors = [];
    const proposals = [];
    const approved = new Set();
    const turns = [];
    let turn = null;
    let usd = s.greeting?.usd || 0;
    let usage = addUsage(emptyUsage(), s.greeting?.usage || {});
    let steps = s.greeting?.steps || 0;
    let lastRunText = '';
    let answer = '';
    let model = null;
    let modelError = null;
    let compactions = 0;
    let planGate = false;
    let followUpSent = false;
    let betweenTurns;
    let followUpSkipped = null;
    let stopped = null;
    let finished = false;
    let busy = false;
    const newTurn = (text, kind) => {
        if (turn)
            turn.endedAt = Date.now();
        turn = { kind, startedAt: Date.now(), endedAt: null, promptChars: text.length, usd: 0, usage: emptyUsage(), steps: 0, toolCalls: [], toolErrors: [], approvals: 0 };
        turns.push(turn);
    };
    s.onDialog = (rec) => { if (turn)
        turn.approvals += 1; log(`answers a ${rec.method} dialog: ${String(rec.title || '').split('\n')[0].slice(0, 100)}`); };
    const sendPrompt = async (text, kind) => {
        idle = false;
        quietSince = null;
        const sentAt = Date.now();
        const r = await s.request({ type: 'prompt', message: text, streamingBehavior: 'followUp' });
        events.push({ type: 'harness-prompt', at: new Date().toISOString(), kind, chars: text.length, text: kind === 'question' || kind === 'second message' ? undefined : text, response: r.success ? r.data : { error: r.error } });
        setTimeout(() => { if (!finished && lastStartAt < sentAt) {
            idle = true;
            checkIdle();
        } }, 20_000);
        return r;
    };
    let resolveDone;
    const done = new Promise((r) => { resolveDone = r; });
    const finish = (why) => { if (finished)
        return; finished = true; stopped = why; closedAt = new Date().toISOString(); closedWhy = why; resolveDone(); };
    if (onCost && s.greeting?.usd && onCost(s.greeting.usd))
        finish(`the re-runs' total cap (at $${usd.toFixed(4)} for this run, in the welcome turn)`);
    const checkIdle = async () => {
        if (finished || busy || checking || !idle || !galaxyDone)
            return;
        checking = true;
        try {
            if (pausedForUser && mayReply())
                return replyAsUser(`Orbit paused its automatic follow-ups ("${pausedForUser.slice(0, 160)}")`);
            if (pausedForUser)
                return finish(`closed early: Orbit paused its automatic follow-ups and waits for a reply the fixed rules don't give ("${pausedForUser.slice(0, 160)}")`);
            const g = await galaxyDone([...historyIds]).catch((e) => ({ done: false, error: e.message }));
            lastGalaxyCheck = { at: new Date().toISOString(), done: g.done, unfinished: (g.unfinished || []).slice(0, 20), histories: g.histories || null, error: g.error || null };
            if (finished || !idle)
                return;
            if (!g.done) {
                quietSince = null;
                return;
            }
            quietSince ??= Date.now();
            if (Date.now() - quietSince >= QUIET_MS && mayReply())
                return replyAsUser('its last turn had ended, nothing was left running in Galaxy, and nothing was waiting for an approval');
            if (Date.now() - quietSince >= QUIET_MS) {
                log('closes the session early: its last turn ended and every Galaxy job and invocation it started has ended');
                finish('closed early: its last turn had ended, and every Galaxy job and invocation in its histories had ended');
            }
        }
        finally {
            checking = false;
        }
    };
    const onSettled = async () => {
        if (finished || busy)
            return;
        busy = true;
        try {
            if (Date.now() >= deadlineAt)
                return finish('its time limit');
            const open = proposals.filter((id) => !approved.has(id));
            if (open.length) {
                for (const id of open) {
                    approved.add(id);
                    turn.approvals += 1;
                    approvalsAsked.push({ at: new Date().toISOString(), kind: 'proposal', id, reply: `/approve ${id}` });
                    log(`approves proposal ${id}`);
                    await sendPrompt(`/approve ${id}`, 'approval');
                }
                return;
            }
            if (/```plan\b/.test(lastRunText)) {
                planGate = true;
                turn.approvals += 1;
                approvalsAsked.push({ at: new Date().toISOString(), kind: 'plan', reply: GO_AHEAD });
                log('approves the plan draft');
                await sendPrompt(GO_AHEAD, 'approval');
                return;
            }
            if (planGate) {
                planGate = false;
                turn.approvals += 1;
                approvalsAsked.push({ at: new Date().toISOString(), kind: 'parameters', reply: GO_AHEAD });
                log('approves the parameter table');
                await sendPrompt(GO_AHEAD, 'approval');
                return;
            }
            if (followUp && !followUpSent) {
                followUpSent = true;
                betweenTurns = await Promise.resolve(followUp.between()).catch((e) => ({ error: e.message }));
                const p2 = followUp.prompt();
                writeFileSync(join(s.runDir, `${s.key.replace(':', '-')}.prompt-2.txt`), p2);
                newTurn(p2, 'second message');
                log('sends the second message');
                await sendPrompt(p2, 'second message');
                return;
            }
            idle = true;
        }
        finally {
            busy = false;
        }
        if (idle)
            checkIdle();
    };
    const onRecord = (rec) => {
        if (rec.type === '__exit') {
            modelError ??= `Orbit exited (code ${rec.code}${rec.signal ? `, ${rec.signal}` : ''})`;
            return finish('Orbit exited');
        }
        if (rec.type === 'message_update' || rec.type === 'tool_execution_update' || rec.type === 'response') {
            if (rec.type === 'response' && rec.success === false)
                events.push({ type: 'rpc-error', command: rec.command, error: rec.error });
            return;
        }
        events.push({ at: new Date().toISOString(), ...slim(rec, s.seenSystem) });
        if (rec.type === 'agent_start') {
            lastRunText = '';
            idle = false;
            quietSince = null;
            lastStartAt = Date.now();
        }
        if (rec.type === 'extension_ui_request' && rec.method === 'notify' && /automatic follow-up (is )?paused/i.test(String(rec.message || '')))
            pausedForUser = String(rec.message);
        if (rec.type === 'tool_execution_start' && rec.args && typeof rec.args === 'object') {
            for (const k of ['history_id', 'historyId'])
                if (typeof rec.args[k] === 'string' && /^[0-9a-f]{16,}$/.test(rec.args[k]))
                    historyIds.add(rec.args[k]);
        }
        if (rec.type === 'tool_execution_end') {
            const out = `${textOf(rec.result)} ${JSON.stringify(rec.result?.details ?? '')}`;
            for (const m of out.matchAll(/"history_id"\s*:\s*"([0-9a-f]{16,})"/g))
                historyIds.add(m[1]);
            if (rec.toolName === 'create_history' && !rec.isError)
                for (const m of out.matchAll(/"id"\s*:\s*"([0-9a-f]{16,})"/g)) {
                    historyIds.add(m[1]);
                    break;
                }
        }
        if (rec.type === 'message_end' && rec.message?.role === 'assistant') {
            const m = rec.message;
            model = m.model || model;
            const u = usageOfPi(m.usage);
            const cost = costAtRates(LUNA_RATES, u);
            steps += 1;
            usd += cost;
            usage = addUsage(usage, u);
            turn.steps += 1;
            turn.usd += cost;
            turn.usage = addUsage(turn.usage, u);
            const t = textOf(m);
            if (t.trim()) {
                lastRunText = t;
                answer = t;
            }
            if (m.stopReason === 'error')
                modelError = String(m.errorMessage || 'the model call failed').slice(0, 600);
            if (usd >= spendStopUsd)
                finish(`its spend stop ($${spendStopUsd.toFixed(4)}, at $${usd.toFixed(4)})`);
            if (onCost && onCost(cost))
                finish(`the re-runs' total cap (at $${usd.toFixed(4)} for this run)`);
        }
        if (rec.type === 'tool_execution_start') {
            toolCalls.push(rec.toolName);
            turn.toolCalls.push(rec.toolName);
            if (LOCAL_TOOLS.has(rec.toolName))
                localToolCalls.push({ at: new Date().toISOString(), tool: rec.toolName, args: rec.args });
            log(`→ ${rec.toolName}`);
        }
        if (rec.type === 'tool_execution_end') {
            const out = textOf(rec.result);
            if (rec.isError) {
                const e = { tool: rec.toolName, error: out.slice(0, 300) };
                toolErrors.push(e);
                turn.toolErrors.push(e);
            }
            log(`${rec.isError ? '✗' : '✓'} ${rec.toolName}${rec.isError ? ` ${out.slice(0, 120)}` : ''}`);
            const id = rec.result?.details?.proposalId;
            if (rec.toolName === 'loom_propose' && !rec.isError && typeof id === 'string' && !rec.result?.details?.error)
                proposals.push(id);
        }
        if (rec.type === 'compaction_start')
            compactions += 1;
        if (rec.type === 'agent_settled')
            onSettled();
    };
    s.listeners.add(onRecord);
    let ticks = 0;
    const timer = setInterval(() => {
        if (Date.now() >= deadlineAt)
            return finish('its time limit');
        if (++ticks % 6 === 0)
            checkIdle();
    }, 5_000);
    try {
        newTurn(prompt, 'question');
        if (s.greeting) {
            turn.usd += s.greeting.usd;
            turn.usage = addUsage(turn.usage, s.greeting.usage);
            turn.steps += s.greeting.steps;
        }
        if (usd >= spendStopUsd)
            finish(`its spend stop ($${spendStopUsd.toFixed(4)}, at $${usd.toFixed(4)}), in the welcome turn`);
        else {
            const r = await sendPrompt(prompt, 'question');
            if (!r.success) {
                modelError = `the prompt was refused: ${r.error}`;
                finish('the prompt was refused');
            }
        }
        await done;
    }
    finally {
        clearInterval(timer);
        s.listeners.delete(onRecord);
        s.onDialog = null;
        if (!s.exited) {
            s.send({ type: 'abort' });
            await sleep(3_000);
        }
        await s.mcp.close();
    }
    if (turn)
        turn.endedAt = Date.now();
    if (followUp && !followUpSent)
        followUpSkipped = 'Orbit had not stopped asking for nothing before the time limit';
    const base = s.key.replace(':', '-');
    const keep = (name, file) => { if (file && existsSync(file))
        writeFileSync(join(s.runDir, `${base}.${name}`), s.scrub(readFileSync(file, 'utf8'))); };
    keep('notebook.md', join(s.cwd, 'notebook.md'));
    keep('activity.jsonl', newestNamed(s.cwd, 'activity.jsonl'));
    keep('pi-session.jsonl', sessionFileFor(join(s.agentDir, 'sessions'), s.folder));
    const turnRecords = turns.map((t) => ({
        sessionId: null, answerId: null, exitCode: modelError ? 1 : 0, status: modelError ? 'error' : 'completed', model, stopped, asked: false,
        approvals: t.approvals, toolCalls: t.toolCalls, toolErrors: t.toolErrors, streamCreditTokens: 0,
        usd: t.usd, usage: t.usage, steps: t.steps, modelError, estimated: [],
        kind: t.kind, startedAt: new Date(t.startedAt).toISOString(), endedAt: new Date(t.endedAt ?? Date.now()).toISOString(), ms: (t.endedAt ?? Date.now()) - t.startedAt,
    }));
    return {
        sessionId: null, answerId: null, events, text: answer, stderr: s.mcp.stderr(), exitCode: modelError ? 1 : 0, model,
        status: modelError ? 'error' : 'completed', asked: false, approvals: approvalsAsked.length, toolCalls, toolErrors,
        streamCreditTokens: 0, stopped, error: modelError, usd, usage, steps, estimated: [],
        turns: turnRecords, approvalsAsked, localToolCalls, compactions, workingFolder: s.cwd, startMs: s.startMs ?? null,
        closedAt, closedWhy, historiesUsed: [...historyIds], lastGalaxyCheck, ...(minimalUser ? { minimalUserReplies: userReplies } : {}),
        greeting: s.greeting ? { usd: s.greeting.usd, usage: s.greeting.usage, steps: s.greeting.steps, ms: s.greeting.ms, settled: s.greeting.settled, error: s.greeting.error, text: s.greeting.text } : null,
        piState: s.state ? { model: s.state.model?.id ?? null, provider: s.state.model?.provider ?? null, thinkingLevel: s.state.thinkingLevel ?? null } : null,
        ...(betweenTurns !== undefined ? { betweenTurns } : {}), ...(followUpSkipped ? { followUpSkipped } : {}),
    };
}
