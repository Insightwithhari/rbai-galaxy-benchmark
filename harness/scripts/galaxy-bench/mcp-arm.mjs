import { request as httpsRequest } from 'node:https';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js';
export const DEPLOYMENT = 'gpt-6-luna';
export const MAX_OUTPUT_TOKENS = 128_000;
export const LUNA_RATES = Object.freeze({
    input: 0.10, cachedInput: 0.01, cacheWrite: 0.125, output: 0.50,
    longContext: { overInputTokens: 272_000, inputMultiplier: 2, outputMultiplier: 1.5 },
});
export const PREAMBLE = 'You are an assistant that uses the Galaxy tools to do the user\'s work in their Galaxy account.';
const MAX_RETRIES = 2;
const TOOL_CALL_TIMEOUT_MS = 10 * 60_000;
export const GALAXY_MCP_ARGS = ['-c', "import re, rank_bm25, runpy; runpy.run_module('galaxy_mcp', run_name='__main__', alter_sys=True)"];
export function costAtRates(rates, { inputTokens = 0, outputTokens = 0, cachedInputTokens = 0, cacheWriteTokens = 0 } = {}) {
    const long = rates.longContext && inputTokens > rates.longContext.overInputTokens ? rates.longContext : null;
    const cached = Math.min(Math.max(0, cachedInputTokens), inputTokens);
    const written = Math.min(Math.max(0, cacheWriteTokens), inputTokens - cached);
    const input = (inputTokens - cached - written) * rates.input
        + cached * (rates.cachedInput ?? rates.input)
        + written * (rates.cacheWrite ?? rates.input);
    return (input * (long?.inputMultiplier ?? 1) + outputTokens * rates.output * (long?.outputMultiplier ?? 1)) / 1_000_000;
}
export const systemPromptOf = (instructions) => `${PREAMBLE}\n\n${instructions}`;
export const functionToolsOf = (tools) => tools.map((t) => ({
    type: 'function', name: t.name, description: t.description ?? '', parameters: t.inputSchema ?? { type: 'object', properties: {} }, strict: false,
}));
export async function startGalaxyMcp({ python, galaxyUrl, galaxyKey, cwd }) {
    mkdirSync(cwd, { recursive: true });
    const transport = new StdioClientTransport({
        command: python, args: GALAXY_MCP_ARGS, cwd, stderr: 'pipe',
        env: { GALAXY_URL: galaxyUrl, GALAXY_API_KEY: galaxyKey, PYTHONIOENCODING: 'utf-8' },
    });
    let stderrTail = '';
    transport.stderr?.on('data', (d) => { stderrTail = (stderrTail + d.toString()).slice(-20_000); });
    const client = new Client({ name: 'rbai-galaxy-bench', version: '1.0.0' }, { capabilities: {} });
    await client.connect(transport, { timeout: 180_000 });
    const tools = [];
    let cursor;
    do {
        const page = await client.listTools(cursor ? { cursor } : {}, { timeout: 180_000 });
        tools.push(...(page.tools || []));
        cursor = page.nextCursor;
    } while (cursor);
    const pid = transport.pid;
    return {
        client, pid, tools,
        server: client.getServerVersion() || null,
        instructions: client.getInstructions() || '',
        stderr: () => stderrTail,
        close: async () => {
            await client.close().catch(() => { });
            if (pid)
                spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { timeout: 30_000, windowsHide: true });
        },
    };
}
export function toolOutputOf(result) {
    const content = Array.isArray(result?.content) ? result.content : [];
    if (content.length && content.every((c) => c?.type === 'text'))
        return content.map((c) => c.text).join('\n');
    if (!content.length && result?.structuredContent !== undefined)
        return JSON.stringify(result.structuredContent);
    return JSON.stringify(content);
}
const RATE_HEADERS = ['x-ratelimit-remaining-tokens', 'x-ratelimit-remaining-requests', 'retry-after', 'apim-request-id', 'x-ms-region'];
function postStream(url, key, body, deadlineAt) {
    return new Promise((resolve) => {
        const u = new URL(url);
        const payload = JSON.stringify(body);
        const started = Date.now();
        let settled = false;
        let timer = null;
        const done = (v) => { if (settled)
            return; settled = true; clearTimeout(timer); resolve({ ...v, ms: Date.now() - started }); };
        const req = httpsRequest({
            method: 'POST', hostname: u.hostname, port: u.port || 443, path: `${u.pathname}${u.search}`,
            headers: { 'content-type': 'application/json', accept: 'text/event-stream', 'api-key': key, 'content-length': Buffer.byteLength(payload) },
        }, (res) => {
            const headers = Object.fromEntries(RATE_HEADERS.filter((h) => res.headers[h] != null).map((h) => [h, String(res.headers[h])]));
            res.setEncoding('utf8');
            if (res.statusCode !== 200) {
                let t = '';
                res.on('data', (d) => { t += d; });
                res.on('end', () => done({ status: res.statusCode, errorText: t.slice(0, 2_000), headers }));
                res.on('error', (e) => done({ status: res.statusCode, networkError: e.message, headers }));
                return;
            }
            let buf = '';
            let final = null;
            let failure = null;
            let events = 0;
            res.on('data', (d) => {
                buf += d;
                let i;
                while ((i = buf.indexOf('\n')) >= 0) {
                    const line = buf.slice(0, i).replace(/\r$/, '');
                    buf = buf.slice(i + 1);
                    if (!line.startsWith('data:'))
                        continue;
                    const data = line.slice(5).trim();
                    if (!data || data === '[DONE]')
                        continue;
                    let e;
                    try {
                        e = JSON.parse(data);
                    }
                    catch {
                        continue;
                    }
                    events += 1;
                    if (e.type === 'response.completed' || e.type === 'response.incomplete' || e.type === 'response.failed')
                        final = e.response;
                    else if (e.type === 'error')
                        failure = e;
                }
            });
            res.on('end', () => done(final ? { status: 200, response: final, events, headers }
                : { status: 200, streamError: failure ? String(failure.message || failure.error?.message || JSON.stringify(failure)).slice(0, 1_000) : 'the stream ended without a response.completed event', events, headers }));
            res.on('error', (e) => done({ status: 200, networkError: e.message, headers }));
        });
        req.on('error', (e) => done({ networkError: e.message }));
        timer = setTimeout(() => { done({ aborted: 'deadline' }); req.destroy(); }, Math.max(0, deadlineAt - Date.now()));
        req.end(payload);
    });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function callLuna(luna, body, deadlineAt, onAttempt) {
    for (let attempt = 1;; attempt++) {
        if (Date.now() >= deadlineAt)
            return { aborted: 'deadline' };
        const res = await postStream(luna.url, luna.key, body, deadlineAt);
        onAttempt({ attempt, status: res.status ?? null, ms: res.ms, aborted: res.aborted || null, error: res.networkError || res.streamError || (res.errorText ? res.errorText.slice(0, 600) : null), headers: res.headers || null });
        if (res.aborted || res.response)
            return res;
        const retryable = res.networkError || res.status === 429 || (res.status >= 500);
        if (retryable && attempt <= MAX_RETRIES) {
            const after = Number(res.headers?.['retry-after']);
            const waitMs = Number.isFinite(after) && after > 0 ? after * 1_000 : 2_000 * attempt;
            if (Date.now() + waitMs >= deadlineAt)
                return { aborted: 'deadline' };
            await sleep(waitMs);
            continue;
        }
        return { error: res.networkError ? `no answer from the model endpoint: ${res.networkError}` : res.streamError ? `the stream failed: ${res.streamError}` : `HTTP ${res.status}: ${res.errorText}`, status: res.status ?? null };
    }
}
const usageOf = (u) => ({
    inputTokens: Number(u?.input_tokens) || 0,
    cachedInputTokens: Number(u?.input_tokens_details?.cached_tokens) || 0,
    cacheWriteTokens: Number(u?.input_tokens_details?.cache_write_tokens) || 0,
    outputTokens: Number(u?.output_tokens) || 0,
    reasoningTokens: Number(u?.output_tokens_details?.reasoning_tokens) || 0,
});
const addUsage = (a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] || 0)]));
export const emptyUsage = () => ({ inputTokens: 0, cachedInputTokens: 0, cacheWriteTokens: 0, outputTokens: 0, reasoningTokens: 0 });
const outputRecord = (output) => output.map((o) => {
    if (o.type === 'reasoning')
        return { type: 'reasoning', summary: (o.summary || []).map((s) => s.text || ''), encryptedChars: (o.encrypted_content || '').length };
    if (o.type === 'function_call')
        return { type: 'function_call', name: o.name, call_id: o.call_id, arguments: o.arguments };
    if (o.type === 'message')
        return { type: 'message', text: (o.content || []).map((c) => c.text || c.refusal || '').join('') };
    return { type: o.type };
});
const messageText = (output) => output.filter((o) => o.type === 'message').flatMap((o) => o.content || []).map((c) => c.text || '').join('');
async function callTool(session, call, deadlineAt, emit) {
    const started = Date.now();
    let args;
    try {
        args = call.arguments ? JSON.parse(call.arguments) : {};
    }
    catch (e) {
        const output = `Error: the arguments of ${call.name} are not valid JSON (${e.message}).`;
        emit({ type: 'tool-result', name: call.name, call_id: call.call_id, ok: false, clientError: true, ms: 0, chars: output.length, output });
        return { output, ok: false };
    }
    try {
        const left = Math.min(TOOL_CALL_TIMEOUT_MS, Math.max(1_000, deadlineAt - Date.now()));
        const result = await session.mcp.client.request({ method: 'tools/call', params: { name: call.name, arguments: args } }, CallToolResultSchema, { timeout: left, maxTotalTimeout: left });
        const output = toolOutputOf(result);
        emit({ type: 'tool-result', name: call.name, call_id: call.call_id, ok: result.isError !== true, isError: result.isError === true, ms: Date.now() - started, chars: output.length, output });
        return { output, ok: result.isError !== true };
    }
    catch (e) {
        const output = `Error: ${e.message}`;
        emit({ type: 'tool-result', name: call.name, call_id: call.call_id, ok: false, mcpError: true, code: e.code ?? null, ms: Date.now() - started, chars: output.length, output });
        return { output, ok: false };
    }
}
export async function runTurn(session, prompt, { deadlineAt, spendStopUsd, effort, emit = () => { }, log = () => { }, onCost = null }) {
    const r = { text: '', status: null, stopped: null, error: null, steps: 0, usd: 0, usage: emptyUsage(), toolCalls: [], toolErrors: [], estimated: [], startedAt: Date.now() };
    session.convo.push({ type: 'message', role: 'user', content: [{ type: 'input_text', text: prompt }] });
    emit({ type: 'turn', at: new Date().toISOString(), promptChars: prompt.length });
    let lastInput = 0;
    let addedChars = prompt.length;
    for (;;) {
        if (Date.now() >= deadlineAt) {
            r.stopped = 'its time limit';
            break;
        }
        if (r.usd >= spendStopUsd) {
            r.stopped = `its spend stop ($${spendStopUsd.toFixed(4)}, at $${r.usd.toFixed(4)})`;
            break;
        }
        r.steps += 1;
        const step = r.steps;
        const body = {
            model: DEPLOYMENT,
            input: [{ type: 'message', role: 'developer', content: [{ type: 'input_text', text: session.system }] }, ...session.convo],
            tools: session.functionTools,
            reasoning: { effort, summary: 'detailed' },
            store: false,
            include: ['reasoning.encrypted_content'],
            max_output_tokens: MAX_OUTPUT_TOKENS,
            stream: true,
        };
        emit({ type: 'request', step, at: new Date().toISOString(), inputItems: body.input.length });
        const res = await callLuna(session.luna, body, deadlineAt, (a) => { if (a.attempt > 1 || a.error || a.aborted)
            emit({ type: 'attempt', step, ...a }); });
        if (res.aborted) {
            const est = { step, inputTokens: lastInput + Math.ceil(addedChars / 4), outputTokens: 0, usd: 0 };
            est.usd = costAtRates(LUNA_RATES, { inputTokens: est.inputTokens });
            r.estimated.push(est);
            r.usd += est.usd;
            r.usage = addUsage(r.usage, { inputTokens: est.inputTokens });
            emit({ type: 'response', step, aborted: 'deadline', estimated: est });
            r.stopped = 'its time limit (during a model call)';
            break;
        }
        if (res.error) {
            r.status = 'error';
            r.error = res.error;
            emit({ type: 'response', step, error: res.error, status: res.status });
            log(`model call failed: ${res.error.slice(0, 200)}`);
            break;
        }
        const resp = res.response;
        const usage = usageOf(resp.usage);
        const usd = costAtRates(LUNA_RATES, usage);
        r.usage = addUsage(r.usage, usage);
        r.usd += usd;
        lastInput = usage.inputTokens;
        addedChars = 0;
        const capReached = onCost ? onCost(usd) : false;
        const output = Array.isArray(resp.output) ? resp.output : [];
        emit({ type: 'response', step, at: new Date().toISOString(), ms: res.ms, status: resp.status, incomplete: resp.incomplete_details || null, error: resp.error || null, model: resp.model, effort: resp.reasoning?.effort ?? null, usage, usd, headers: res.headers, output: outputRecord(output) });
        if (resp.status === 'failed') {
            r.status = 'error';
            r.error = `the response failed: ${JSON.stringify(resp.error || {}).slice(0, 500)}`;
            break;
        }
        session.convo.push(...output);
        const text = messageText(output);
        if (text)
            r.text = text;
        const calls = output.filter((o) => o.type === 'function_call');
        if (resp.status === 'incomplete')
            r.incomplete = resp.incomplete_details || true;
        if (!calls.length) {
            r.status = resp.status === 'incomplete' ? 'incomplete' : 'completed';
            break;
        }
        if (capReached) {
            r.stopped = `the re-runs' total cap, before its last step's ${calls.length} tool call(s) ran`;
            break;
        }
        if (r.usd >= spendStopUsd) {
            r.stopped = `its spend stop ($${spendStopUsd.toFixed(4)}, at $${r.usd.toFixed(4)}), before its last step's ${calls.length} tool call(s) ran`;
            break;
        }
        if (Date.now() >= deadlineAt) {
            r.stopped = `its time limit, before its last step's ${calls.length} tool call(s) ran`;
            break;
        }
        for (const c of calls) {
            r.toolCalls.push(c.name);
            emit({ type: 'tool-call', step, name: c.name, call_id: c.call_id, arguments: c.arguments });
            log(`→ ${c.name}`);
        }
        const outs = await Promise.all(calls.map((c) => callTool(session, c, deadlineAt, (e) => emit({ step, ...e }))));
        for (const [i, c] of calls.entries()) {
            const o = outs[i];
            if (!o.ok)
                r.toolErrors.push({ tool: c.name, error: o.output.slice(0, 300) });
            log(`${o.ok ? '✓' : '✗'} ${c.name}${o.ok ? '' : ` ${o.output.slice(0, 120)}`}`);
            session.convo.push({ type: 'function_call_output', call_id: c.call_id, output: o.output });
            addedChars += o.output.length;
        }
    }
    r.endedAt = Date.now();
    emit({ type: 'done', at: new Date().toISOString(), status: r.status, stopped: r.stopped, error: r.error, steps: r.steps, usage: r.usage, usd: r.usd, toolCalls: r.toolCalls.length, toolErrors: r.toolErrors.length, text: r.text });
    return r;
}
