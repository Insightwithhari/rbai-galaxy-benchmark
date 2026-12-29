#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { freemem, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { GalaxyNoAnswer, galaxyClient, galaxyTime, isUpload, SETTLED, toolDeclares } from './galaxy-bench/galaxy.mjs';
import { CASES, variants } from './galaxy-bench/cases.mjs';
import { DEPLOYMENT, emptyUsage, functionToolsOf, GALAXY_MCP_ARGS, LUNA_RATES, MAX_OUTPUT_TOKENS, PREAMBLE, runTurn, startGalaxyMcp, systemPromptOf } from './galaxy-bench/mcp-arm.mjs';
import { pairGate } from './galaxy-bench/pair-gate.mjs';
import { startBuiltinMcp } from './galaxy-bench/builtin-mcp.mjs';
import { openOrbitSession, orbitArmSetup, orbitCase } from './galaxy-bench/orbit-arm.mjs';
import { pushRun } from './galaxy-bench/push-run.mjs';
import { makeLedger } from './galaxy-bench/rerun-ledger.mjs';
import { galaxyClient as galaxyClientCreatedBefore } from './galaxy-bench/galaxy-created-before.mjs';
import { galaxyClient as galaxyClientCut } from './galaxy-bench/galaxy-cut.mjs';
const args = process.argv.slice(2);
const flag = (name, dflt = '') => { const a = args.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : dflt; };
const list = (name) => flag(name).split(',').map((s) => s.trim()).filter(Boolean);
const LABEL = flag('label', 'unlabelled');
const PRIOR_FILE = flag('late-read') || flag('resume') || null;
const ARM = flag('arm') || (PRIOR_FILE && existsSync(PRIOR_FILE) ? JSON.parse(readFileSync(PRIOR_FILE, 'utf8')).arm : null) || 'rbai';
const EXTERNAL_ARMS = ['galaxy-mcp', 'galaxy-builtin', 'orbit'];
const MCP_ARM = EXTERNAL_ARMS.includes(ARM);
const BUILTIN_ARM = ARM === 'galaxy-builtin';
const ORBIT_ARM = ARM === 'orbit';
const MCP_PYTHON = flag('galaxy-mcp-python', '<home>\\galaxy-mcp-venv\\Scripts\\python.exe');
const MCP_EFFORT = flag('effort', 'medium');
const CONCURRENCY = Math.max(1, Math.floor(Number(flag('concurrency', '1'))) || 1);
const SEND_ENDS_BY = flag('send-if-ends-by') ? Date.parse(flag('send-if-ends-by')) : null;
if (flag('send-if-ends-by') && !Number.isFinite(SEND_ENDS_BY)) {
    console.error(`--send-if-ends-by=${flag('send-if-ends-by')} is not a time. Nothing was run.`);
    process.exit(2);
}
const START_MARGIN_MS = Number(flag('start-margin-min', '5')) * 60_000;
const SEND_GAP_MS = Number(flag('send-gap-sec', '0')) * 1000;
const LOW_HOLD_MB = Number(flag('low-hold-mb', '0')) || 0;
const LOW_HOLD_MS = Number(flag('low-hold-min', '5')) * 60_000;
const RECOVER_MS = Number(flag('recover-min', '2')) * 60_000;
const MEMORY_LOG = args.includes('--memory-log');
const SEND_GAP_FILE = flag('send-gap-file') || null;
const PROJECTION_CAP = Number(flag('projection-cap', '0')) || 0;
function projectionNow() {
    const runsDir = dirname(OUT);
    const prefix = basename(OUT).slice(0, 25);
    const jl = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { try {
        return JSON.parse(l);
    }
    catch {
        return null;
    } }).filter(Boolean) : []);
    const ledgerLines = LEDGER_DIR ? jl(join(LEDGER_DIR, 'ledger.jsonl')).filter((x) => !x.kind) : [];
    const real = ledgerLines.reduce((s, x) => s + (Number(x.usd) || 0), 0);
    const spent = new Map();
    for (const x of ledgerLines)
        spent.set(`${x.folder}|${x.key}`, (spent.get(`${x.folder}|${x.key}`) || 0) + (Number(x.usd) || 0));
    const limitOf = new Map(variants(CASES).map((x) => [x.key, x.case.timeLimitMin]));
    let projected = 0;
    let open = 0;
    for (const d of readdirSync(runsDir).filter((x) => x.startsWith(prefix) && existsSync(join(runsDir, x, 'sends.jsonl')))) {
        let rows = [];
        try {
            rows = JSON.parse(readFileSync(join(runsDir, d, 'results.json'), 'utf8')).results || [];
        }
        catch {
            rows = [];
        }
        const ended = new Set(rows.filter((r) => r.sessionClosedAt || r.turnEndedAt).map((r) => r.key));
        for (const s of jl(join(runsDir, d, 'sends.jsonl'))) {
            if (ended.has(s.key))
                continue;
            const t0 = Date.parse(s.at);
            const lim = (limitOf.get(s.key) || 60) * 60_000;
            const so = spent.get(`${d}|${s.key}`) || 0;
            const el = Math.max(60_000, now() - t0);
            const left = Math.max(0, t0 + lim - now());
            projected += (so / el) * left;
            open += 1;
        }
    }
    return { real, projected, open };
}
const sharedLastSend = () => { try {
    return SEND_GAP_FILE && existsSync(SEND_GAP_FILE) ? Date.parse(readFileSync(SEND_GAP_FILE, 'utf8').trim()) || 0 : 0;
}
catch {
    return 0;
} };
const MIN_FREE_MB = Number(flag('min-free-mb', '0')) || 0;
const QUEUE_SINCE = flag('queue-rule-since') === 'start' ? Date.now() : flag('queue-rule-since') ? Date.parse(flag('queue-rule-since')) : null;
if (flag('queue-rule-since') && !Number.isFinite(QUEUE_SINCE)) {
    console.error(`--queue-rule-since=${flag('queue-rule-since')} is not a time. Nothing was run.`);
    process.exit(2);
}
const QUEUE_WAIT_MAX_MIN = Number(flag('queue-wait-max-min', '10')) || 10;
const SKIP_SENT_IN = list('skip-sent-in');
const ORDER_FROM = flag('order-from') || null;
const CAP_WITH = list('cap-with');
const ONE_STEP_USD = 0.015;
const ALSO_CAP = Number(flag('also-cap', '0')) || 0;
const ALSO_WITH = list('also-with');
const START_AFTER = list('start-after');
const START_AT = flag('start-at') ? Date.parse(flag('start-at')) : null;
if (flag('start-at') && !Number.isFinite(START_AT)) {
    console.error(`--start-at=${flag('start-at')} is not a time. Nothing was run.`);
    process.exit(2);
}
const DONE_FILE = flag('done-file') || null;
const PUSH_WHEN_DONE = args.includes('--push-when-done');
const NO_SPEND_STOP = args.includes('--no-spend-stop');
const STARTED = args.includes('--started-in-time');
const CUT_AT = flag('cut-at') ? JSON.parse(readFileSync(flag('cut-at'), 'utf8')) : null;
const GALAXY_ONLY = STARTED || Boolean(CUT_AT) || args.includes('--galaxy-only');
const REREAD = args.includes('--reread');
const RERUN_RESERVE = 2;
const LEDGER_DIR = flag('ledger') || null;
const MINIMAL_USER = args.includes('--minimal-user') ? { text: "Please continue. Everything I know is in my first message, so where it doesn't say, use your best judgement.", max: 5 } : null;
function rowsIn(dir) {
    try {
        return existsSync(join(dir, 'results.json')) ? (JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8')).results || []) : [];
    }
    catch {
        return [];
    }
}
function worstOf(dirs) {
    const byBase = new Map(variants(CASES).map((x) => [x.key.replace(':', '-'), x]));
    let w = 0;
    for (const dir of dirs) {
        if (!existsSync(dir))
            continue;
        const usdOf = new Map(rowsIn(dir).map((r) => [r.key.replace(':', '-'), r.usd || 0]));
        for (const f of readdirSync(dir).filter((x) => x.endsWith('.prompt.txt'))) {
            const base = f.replace(/\.prompt\.txt$/, '');
            w += usdOf.has(base) ? usdOf.get(base) : (byBase.get(base)?.case.spendStopCredits ?? 900) * USD_PER_CREDIT * (NO_SPEND_STOP ? RERUN_RESERVE : 1) + ONE_STEP_USD;
        }
    }
    return w;
}
function openIn(dirs) {
    return dirs.some((dir) => {
        if (!existsSync(dir))
            return false;
        const done = new Set(rowsIn(dir).map((r) => r.key.replace(':', '-')));
        return readdirSync(dir).some((x) => x.endsWith('.prompt.txt') && !done.has(x.replace(/\.prompt\.txt$/, '')));
    });
}
const ENGINE = MCP_ARM ? ARM : flag('engine', 'off');
const PAIRED = ENGINE === 'pair';
const PAIR_ORDER = flag('pair-order', 'alternate');
const RESERVE_USD = Number(flag('reserve-usd', '0'));
const REQUIRES = flag('requires') || null;
const START_WHEN = flag('start-when') || null;
const INBOX = flag('inbox') || null;
const INBOX_SEEN = flag('inbox-seen') || 'none';
let requiresLive = null;
const SET_ENGINE = args.includes('--set-engine');
const KEEP_SWITCH = args.includes('--keep-switch');
const SCORE = flag('score', 'each');
const ORDER = flag('order', 'spread');
const LATE = flag('late-read');
const RESUME = flag('resume') || null;
const READS_ONLY_WHY = flag('reads-only') || null;
const READS_ONLY = Boolean(READS_ONLY_WHY);
if (args.includes('--reads-only')) {
    console.error('--reads-only needs its reason: --reads-only=<why the run makes only its reads>. Nothing was run.');
    process.exit(2);
}
const RETRY_NOT_RUN = new Set(list('retry-not-run'));
if (RETRY_NOT_RUN.size && !RESUME) {
    console.error('--retry-not-run needs --resume. Nothing was run.');
    process.exit(2);
}
const QUOTA_CAP = Number(flag('quota-cap', '0'));
const MAX_USD = Number(flag('max-usd', '2.70'));
const USD_PER_CREDIT = Number(flag('usd-per-credit', '0.0002754'));
const REQUIRED_MODEL = flag('model', 'gpt-6-luna');
const PREFIX = flag('prefix', 'rbai-bench');
const FILLERS = flag('fillers') !== '' && Number.isInteger(Number(flag('fillers'))) ? Number(flag('fillers')) : 51;
const CHECK = args.includes('--check-readback');
const LIST = args.includes('--list');
const SEND_GALAXY_KEY = args.includes('--send-galaxy-key');
const U = (process.env.GALAXY_URL || 'https://usegalaxy.eu').replace(/\/+$/, '');
const K = process.env.GALAXY_API_KEY;
const LUNA = { url: process.env.LUNA_URL || '', key: process.env.LUNA_KEY || '' };
const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:3002').replace(/\/+$/, '');
const CLI = join('apps', 'cli', 'dist', 'rbai.mjs');
const OUT = LATE ? dirname(LATE) : RESUME ? dirname(RESUME) : flag('out') ? flag('out') : join('.agents', 'tasks', 'galaxy-night', 'bench', 'runs', `${new Date().toISOString().replace(/[:.]/g, '-')}-${LABEL.replace(/[^a-z0-9]+/gi, '-')}`);
const PG = pairGate(args, { out: OUT });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Date.now();
const titleOf = (label, key) => `Galaxy bench ${label}: ${key}`;
let personalValues = [];
function setPersonal(me) {
    const email = typeof me?.email === 'string' ? me.email : '';
    personalValues = [me?.username, email, email ? createHash('md5').update(email.trim().toLowerCase()).digest('hex') : null]
        .filter((v) => typeof v === 'string' && v.length >= 6);
}
const secretValues = [K, LUNA.key, LUNA.url, ...(() => { try {
        const h = LUNA.url ? new URL(LUNA.url).hostname : null;
        return h ? [h, h.split('.')[0]] : [];
    }
    catch {
        return [];
    } })()]
    .filter((v) => typeof v === 'string' && v.length >= 8);
const scrub = (text) => secretValues.reduce((t, v) => t.split(v).join('[a secret]'), personalValues.reduce((t, v) => t.split(v).join('[the account]'), String(text)));
const writeScrubbed = (file, text) => writeFileSync(file, scrub(text));
const LEDGER = LEDGER_DIR ? makeLedger({ dir: LEDGER_DIR, capUsd: MAX_USD, folder: basename(OUT) }) : null;
function spread(vs) {
    const groups = [];
    for (const v of vs) {
        const g = groups.find((x) => x.id === v.case.id);
        if (g)
            g.vs.push(v);
        else
            groups.push({ id: v.case.id, vs: [v] });
    }
    const seen = new Set();
    const first = [];
    const rest = [];
    for (const g of groups) {
        const keys = g.vs.map((v) => `${v.case.tier}/${v.class}`);
        if (keys.some((x) => !seen.has(x))) {
            keys.forEach((x) => seen.add(x));
            first.push(g);
        }
        else
            rest.push(g);
    }
    return [...first, ...rest].flatMap((g) => g.vs);
}
function chosenVariants() {
    const only = list('only');
    const tiers = list('tier');
    const classes = list('class');
    const wording = flag('wording');
    const vs = variants(CASES).filter((v) => {
        if (only.length && !only.includes(v.key) && !only.includes(v.case.id))
            return false;
        if (tiers.length && !tiers.includes(v.case.tier))
            return false;
        if (classes.length && !classes.includes(v.class))
            return false;
        if (wording && v.wording && v.wording !== wording)
            return false;
        if (v.case.engineOnly && ENGINE === 'off' && !CHECK)
            return false;
        return true;
    });
    if (ORDER_FROM) {
        const nOf = new Map(JSON.parse(readFileSync(ORDER_FROM, 'utf8')).order.map((o) => [o.key, o.n]));
        return [...vs].map((v, i) => ({ v, i })).sort((a, b) => (nOf.get(a.v.key) ?? 1e9 + a.i) - (nOf.get(b.v.key) ?? 1e9 + b.i)).map((x) => x.v);
    }
    if (ORDER === 'longest-first') {
        const at = new Map();
        let n = 0;
        for (const c of CASES)
            for (const key of c.wordings ? Object.keys(c.wordings).map((w) => `${c.id}:${w}`) : [c.id])
                at.set(key, n++);
        return [...vs].sort((a, b) => b.case.timeLimitMin - a.case.timeLimitMin || at.get(a.key) - at.get(b.key));
    }
    if (ORDER === 'only' && only.length) {
        const at = (v) => { const i = only.indexOf(v.key); return i >= 0 ? i : only.indexOf(v.case.id); };
        return vs.map((v, i) => ({ v, i })).sort((a, b) => at(a.v) - at(b.v) || a.i - b.i).map((x) => x.v);
    }
    return ORDER === 'spread' && !CHECK ? spread(vs) : vs;
}
if (LIST) {
    for (const v of variants(CASES))
        console.log([v.key.padEnd(30), v.case.tier.padEnd(9), String(v.class).padEnd(13), v.case.engineOnly ? 'engine on only' : '', `${v.case.timeLimitMin} min`, `${v.case.spendStopCredits} credits`, v.case.source.title].join('  '));
    process.exit(0);
}
if (!K) {
    console.error('GALAXY_API_KEY required');
    process.exit(2);
}
if (!['rbai', ...EXTERNAL_ARMS].includes(ARM)) {
    console.error(`--arm=${ARM} is not an arm (rbai, ${EXTERNAL_ARMS.join(', ')}). Nothing was run.`);
    process.exit(2);
}
if (MCP_ARM && (flag('engine') || SET_ENGINE || SEND_GALAXY_KEY)) {
    console.error(`--arm=${ARM} runs no RBAi turn, so --engine, --set-engine and --send-galaxy-key do not apply. Nothing was run.`);
    process.exit(2);
}
if (CONCURRENCY > 1 && !MCP_ARM) {
    console.error(`--concurrency applies to the ${EXTERNAL_ARMS.join(', ')} arms only: the RBAi arm runs its CLI turns one at a time. Nothing was run.`);
    process.exit(2);
}
if (MCP_ARM && !CHECK && !LATE && !(LUNA.url && LUNA.key)) {
    console.error(`the ${ARM} arm needs LUNA_URL and LUNA_KEY in this process's environment. Nothing was run.`);
    process.exit(2);
}
if (!CHECK && !LATE && !MCP_ARM && !existsSync(CLI)) {
    console.error(`${CLI} not found: build the CLI first (pnpm --filter @1declab/cli run build)`);
    process.exit(2);
}
const gx = galaxyClient({ url: U, key: K });
let TOKEN = '';
let csrf = null;
async function api(method, p, body) {
    const headers = { authorization: `Bearer ${TOKEN}`, accept: 'application/json' };
    if (body !== undefined)
        headers['content-type'] = 'application/json';
    if (method !== 'GET' && !TOKEN.startsWith('dlab_')) {
        csrf ??= (async () => { const r = await fetch(`${BASE_URL}/api/csrf-token`, { headers: { authorization: `Bearer ${TOKEN}` } }); return (await r.json()).csrfToken; })();
        const t = await csrf;
        headers['x-csrf-token'] = t;
        headers.cookie = `dreamlab_csrf=${t}`;
    }
    const r = await fetch(`${BASE_URL}/api${p}`, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(60_000) });
    const t = await r.text();
    let data = null;
    try {
        data = JSON.parse(t);
    }
    catch {
        data = t;
    }
    if (!r.ok)
        throw new Error(`RBAi ${method} ${p.split('?')[0]} answered HTTP ${r.status}: ${String(t).slice(0, 200)}`);
    return data;
}
async function login() {
    if (process.env.RBAI_API_KEY)
        return process.env.RBAI_API_KEY;
    const res = await fetch(`${BASE_URL}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: process.env.RBAI_EMAIL, password: process.env.RBAI_PASSWORD }) });
    if (!res.ok)
        throw new Error(`login HTTP ${res.status}`);
    for (const c of res.headers.getSetCookie?.() || []) {
        const m = /(?:^|;\s*)dreamlab_token=([^;]+)/.exec(c);
        if (m)
            return decodeURIComponent(m[1]);
    }
    throw new Error('no dreamlab_token cookie in the login answer');
}
async function storedChat(sessionId) {
    const chat = await api('GET', `/workspace/chats/${encodeURIComponent(sessionId)}`);
    const msgs = Array.isArray(chat?.messages) ? chat.messages : [];
    return {
        title: chat?.title ?? null,
        messages: msgs.map((m) => {
            const role = m.role || (m.author === 'user' || m.author === 'human' ? 'user' : m.author === 'system' ? 'system' : m.author ? 'assistant' : null);
            const text = typeof m.rawContent === 'string' && m.rawContent ? m.rawContent : Array.isArray(m.parts) ? m.parts.filter((p) => p?.type === 'text').map((p) => p.text).join('\n') : String(m.content ?? '');
            const stamp = m.timestamp ?? m.createdAt ?? m.created_at ?? m.metadata?.createdAt ?? null;
            const at = typeof stamp === 'number' ? stamp : (Date.parse(stamp || '') || null);
            const ct = m.metadata?.tokenUsage?.creditTokens;
            const id = String(m.id || '');
            return { id, role, author: m.author ?? null, kind: m.metadata?.kind ?? null, heal: /^heal-.+-\d+$/.test(id), text, at, creditTokens: typeof ct === 'number' ? ct : null, contextUsage: Boolean(m.metadata?.contextUsage), turnTools: Array.isArray(m.metadata?.activeMcpTools) || Array.isArray(m.metadata?.usedTools),
                startedAt: Number(m.metadata?.createdAt) || null, tools: Array.isArray(m.parts) ? m.parts.map((p) => (typeof p?.type === 'string' && p.type.startsWith('tool-') ? p.type.slice(5) : null)).filter(Boolean) : [] };
        }),
    };
}
function afterTurn(chat, answerId) {
    const msgs = chat?.messages || [];
    let i = msgs.findIndex((m) => m.id === answerId);
    if (i < 0) {
        const lastUser = msgs.map((m) => m.role).lastIndexOf('user');
        i = msgs.findIndex((m, j) => j > lastUser && m.role === 'assistant');
    }
    return i >= 0 ? msgs.slice(i + 1) : [];
}
function runCli(prompt, { limitMs, spendStop, tokensPerCredit, logPrefix, session = null }) {
    return new Promise((resolve) => {
        const child = spawn(process.execPath, [CLI, 'galaxy', 'ask', '-', '--api-url', `${BASE_URL}/api`, '--galaxy-server', U, '--no-input', '--output-format', 'stream-json', ...(session ? ['--session', session] : [])], {
            env: { ...envWithoutGalaxyKey(), RBAI_API_KEY: TOKEN, ...(SEND_GALAXY_KEY ? { GALAXY_API_KEY: K } : {}), NO_COLOR: '1', FORCE_COLOR: '0' },
            shell: false,
        });
        const r = { sessionId: null, answerId: null, events: [], text: '', stderr: '', exitCode: null, model: null, status: null, asked: false, approvals: 0, toolCalls: [], toolErrors: [], liveCredits: 0, streamCreditTokens: 0, stopped: null };
        let buf = '';
        const stop = async (why) => {
            if (r.stopped || !r.sessionId)
                return;
            r.stopped = why;
            console.log(`${logPrefix}stopping the turn: ${why}`);
            await api('POST', `/agent/galaxy-ui/${encodeURIComponent(r.sessionId)}/stop`, { answerId: r.answerId }).catch((e) => console.log(`${logPrefix}the stop failed: ${e.message}`));
            setTimeout(() => child.kill(), 60_000).unref();
        };
        const timer = setTimeout(() => stop(`its time limit of ${Math.round(limitMs / 60_000)} min`), limitMs);
        child.stdout.on('data', (d) => {
            buf += d.toString();
            let i;
            while ((i = buf.indexOf('\n')) >= 0) {
                const line = buf.slice(0, i).trim();
                buf = buf.slice(i + 1);
                if (!line)
                    continue;
                let e;
                try {
                    e = JSON.parse(line);
                }
                catch {
                    continue;
                }
                r.events.push(e);
                if (e.type === 'session') {
                    r.sessionId = e.sessionId;
                    r.answerId = `galaxy-ai-${e.clientRunId}`;
                    console.log(`${logPrefix}chat ${e.sessionId}`);
                }
                else if (e.type === 'tool-call') {
                    r.toolCalls.push(e.toolName);
                    console.log(`${logPrefix}→ ${e.toolName}`);
                }
                else if (e.type === 'tool-result') {
                    if (!e.ok)
                        r.toolErrors.push({ tool: e.toolName, error: String(e.error || '').slice(0, 300) });
                    console.log(`${logPrefix}${e.ok ? '✓' : '✗'} ${e.toolName}${e.error ? ` ${String(e.error).slice(0, 120)}` : ''}`);
                }
                else if (e.type === 'ask-user')
                    r.asked = true;
                else if (e.type === 'approval')
                    r.approvals += 1;
                else if (e.type === 'progress' && typeof e.creditTokens === 'number') {
                    r.streamCreditTokens = Math.max(r.streamCreditTokens, e.creditTokens);
                    r.liveCredits = e.creditTokens / tokensPerCredit;
                    if (r.liveCredits >= spendStop)
                        stop(`its spend stop of ${spendStop} credits (at ${r.liveCredits.toFixed(1)})`);
                }
                else if (e.type === 'done') {
                    r.text = e.text || '';
                    r.model = e.model;
                    r.status = e.status;
                    if (typeof e.usage?.creditTokens === 'number')
                        r.streamCreditTokens = Math.max(r.streamCreditTokens, e.usage.creditTokens);
                }
            }
        });
        child.stderr.on('data', (d) => { r.stderr += d.toString(); });
        child.on('close', (code) => { clearTimeout(timer); r.exitCode = code; resolve(r); });
        child.on('error', (e) => { clearTimeout(timer); r.exitCode = -1; r.stderr += String(e); resolve(r); });
        child.stdin.end(prompt);
    });
}
function modelList() {
    return new Promise((resolve) => {
        const child = spawn(process.execPath, [CLI, 'model', 'list', '-o', 'json', '--api-url', `${BASE_URL}/api`], { env: { ...envWithoutGalaxyKey(), RBAI_API_KEY: TOKEN, NO_COLOR: '1' }, shell: false });
        let out = '';
        child.stdout.on('data', (d) => { out += d; });
        child.on('close', () => { try {
            resolve(JSON.parse(out));
        }
        catch {
            resolve({ unreadable: out.slice(0, 300) });
        } });
    });
}
function envWithoutGalaxyKey() {
    return Object.fromEntries(Object.entries(process.env).filter(([n]) => n.toUpperCase() !== 'GALAXY_API_KEY'));
}
const linkBytes = new Map();
const placeholder = new Proxy(() => 'x', { get: (_t, p) => (p === Symbol.toPrimitive ? () => 'x' : p === 'toString' || p === 'valueOf' ? () => 'x' : p === 'length' ? 1 : placeholder) });
async function inputBytesOf(v) {
    let text = '';
    try {
        text = `${v.prompt(placeholder)}\n${v.case.followUp ? v.case.followUp.prompt(placeholder) : ''}`;
    }
    catch {
        text = '';
    }
    const urls = [...new Set((text.match(/https?:\/\/[^\s"'<>)]+/g) || []).map((u) => u.replace(/[.,;:]+$/, '')))];
    let bytes = text.length;
    const unknown = [];
    for (const u of urls) {
        if (!linkBytes.has(u)) {
            const n = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(30_000) }).then((r) => (r.ok ? Number(r.headers.get('content-length')) : NaN), () => NaN);
            linkBytes.set(u, n);
        }
        const n = linkBytes.get(u);
        if (Number.isFinite(n) && n >= 0)
            bytes += n;
        else
            unknown.push(u);
    }
    return { bytes, urls: urls.length, unknown };
}
const GALAXY_PATHS = ['<the paths of the RBAi Galaxy Agent\'s server code in RBAi\'s private repository>'];
const REPO = '<RBAi\'s private repository>';
let baseline = flag('production') || null;
const deploysSeen = new Map();
function deploys() {
    const r = spawnSync('gh', ['run', 'list', '--repo', REPO, '--workflow', 'deploy-aws.yml', '--branch', 'main', '--limit', '5', '--json', 'headSha,conclusion,status,createdAt,updatedAt'], { encoding: 'utf8', timeout: 90_000 });
    if (r.status !== 0)
        return { error: String(r.stderr || r.error || 'gh failed').trim().slice(0, 200) };
    try {
        return { runs: JSON.parse(r.stdout) };
    }
    catch {
        return { error: 'gh gave no JSON' };
    }
}
function galaxyChangesBetween(a, b) {
    spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'fetch', '--quiet', 'origin', 'main'], { encoding: 'utf8', timeout: 120_000 });
    const r = spawnSync('git', ['diff', '--stat', a, b, '--', ...GALAXY_PATHS], { encoding: 'utf8', timeout: 60_000 });
    if (r.status !== 0)
        return { error: String(r.stderr || 'git diff failed').trim().slice(0, 200) };
    return { stat: r.stdout.trim() };
}
const BACKEND_PATHS = ['apps/backend', 'packages', 'infra', '.github/workflows', '.agents/skills', ':(top)package.json', ':(top)pnpm-lock.yaml'];
function liveBefore(createdAt) {
    const t = Date.parse(createdAt);
    const before = [...deploysSeen.values()].filter((s) => s.conclusion === 'success' && Date.parse(s.createdAt) < t).sort((p, q) => Date.parse(q.createdAt) - Date.parse(p.createdAt));
    return before[0]?.sha || baseline;
}
function lockImporters(sha) {
    const r = spawnSync('git', ['show', `${sha}:pnpm-lock.yaml`], { encoding: 'utf8', timeout: 60_000, maxBuffer: 64 * 2 ** 20 });
    if (r.status !== 0)
        return null;
    const lines = r.stdout.split(/\r?\n/);
    const start = lines.findIndex((l) => /^importers:\s*$/.test(l));
    if (start < 0)
        return null;
    const blocks = {};
    let key = null;
    for (let i = start + 1; i < lines.length; i++) {
        const l = lines[i];
        if (/^\S/.test(l))
            break;
        const m = /^ {2}(\S[^:]*):\s*$/.exec(l);
        if (m) {
            const name = m[1].replace(/^['"]|['"]$/g, '');
            key = name === 'apps/backend' || name.startsWith('packages/') ? name : null;
            if (key)
                blocks[key] = [];
            continue;
        }
        if (key)
            blocks[key].push(l);
    }
    return Object.fromEntries(Object.entries(blocks).map(([k, v]) => [k, v.join('\n').trim()]));
}
function backendTierOf(sha, createdAt) {
    const prev = liveBefore(createdAt);
    const r = spawnSync('git', ['diff', '--stat', prev, sha, '--', ...BACKEND_PATHS], { encoding: 'utf8', timeout: 60_000 });
    if (r.status !== 0)
        return { error: String(r.stderr || 'git diff failed').trim().slice(0, 200) };
    const stat = r.stdout.trim();
    if (stat) {
        const names = spawnSync('git', ['diff', '--name-only', prev, sha, '--', ...BACKEND_PATHS], { encoding: 'utf8', timeout: 60_000 }).stdout?.trim().split(/\r?\n/).filter(Boolean) || [];
        if (names.length && names.every((n) => n === 'pnpm-lock.yaml')) {
            const a = lockImporters(prev);
            const b = lockImporters(sha);
            if (a && b && JSON.stringify(a) === JSON.stringify(b))
                return { tier: 'web', comparedWith: prev, backendDiff: stat, lockfile: `pnpm-lock.yaml changed, but not its importers of the backend (${Object.keys(b).join(', ')})` };
        }
    }
    return { tier: stat ? 'shared' : 'web', comparedWith: prev, backendDiff: stat || null };
}
async function beforeTurn() {
    if (existsSync(join(OUT, 'STOP')))
        return { stop: 'a STOP file in the run folder' };
    const floorMb = MIN_FREE_MB || 300;
    for (let i = 0; i < 10 && freemem() < floorMb * 2 ** 20; i++) {
        console.log(`  free memory ${Math.round(freemem() / 2 ** 20)} MB, under ${floorMb} MB: waiting a minute (${i + 1} of 10)`);
        await sleep(60_000);
    }
    if (MCP_ARM)
        return { production: null };
    let me = null;
    for (let i = 0; i < 3 && !me; i++) {
        me = await api('GET', '/auth/me').catch((e) => { console.log(`  /auth/me not read: ${e.message}`); return null; });
        if (!me)
            await sleep(30_000);
    }
    if (!me)
        return { stop: '/auth/me could not be read three times, so the model could not be checked' };
    const choice = me.user?.modelChoice?.model ?? null;
    const surfaces = me.user?.surfaceModels && typeof me.user.surfaceModels === 'object' ? me.user.surfaceModels : {};
    const off = Object.entries(surfaces).filter(([, m]) => m !== REQUIRED_MODEL).map(([s, m]) => `${s} ${m}`);
    if (choice !== REQUIRED_MODEL || off.length || !Object.keys(surfaces).length)
        return { stop: `the account's model changed (modelChoice ${choice}; surfaces not ${REQUIRED_MODEL}: ${off.join(', ') || (Object.keys(surfaces).length ? 'none' : 'no surfaces read')})` };
    const d = deploys();
    if (d.error) {
        console.log(`  the deploys could not be read (${d.error}); production's commit is not recorded for this turn`);
        return { production: null };
    }
    const live = d.runs.find((x) => x.status === 'completed' && x.conclusion === 'success')?.headSha || null;
    baseline ??= live;
    const same = (a, b) => Boolean(a && b && (a.startsWith(b) || b.startsWith(a)));
    const baseAt = Date.parse(d.runs.find((y) => same(y.headSha, baseline))?.createdAt || '') || 0;
    const newer = d.runs.filter((x) => !same(x.headSha, baseline) && Date.parse(x.createdAt) > baseAt);
    for (const x of newer) {
        let seen = deploysSeen.get(x.headSha);
        if (!seen) {
            const diff = galaxyChangesBetween(baseline, x.headSha);
            if (diff.error)
                return { stop: `a newer deploy of ${x.headSha.slice(0, 8)} (${x.status}) could not be compared with ${baseline.slice(0, 8)}: ${diff.error}` };
            seen = { sha: x.headSha, createdAt: x.createdAt, tier: diff.stat ? 'galaxy' : 'shared', galaxyDiff: diff.stat || null };
            if (!diff.stat) {
                const t = backendTierOf(x.headSha, x.createdAt);
                if (t.error)
                    return { stop: `a newer deploy of ${x.headSha.slice(0, 8)} (${x.status}) could not be compared with the commit live before it: ${t.error}` };
                Object.assign(seen, t);
            }
            deploysSeen.set(x.headSha, seen);
            console.log(`  a newer deploy of ${x.headSha.slice(0, 8)} (${x.status}) ${seen.tier === 'galaxy' ? 'changes Galaxy paths' : seen.tier === 'web' ? `changes no backend file since ${seen.comparedWith.slice(0, 8)}, the commit live before it, so it leaves no pair out` : 'changes no Galaxy path, so the run goes on and the pairs it spans are left out'} (since ${baseline.slice(0, 8)})`);
        }
        Object.assign(seen, { status: x.status, conclusion: x.conclusion, updatedAt: x.updatedAt });
        if (seen.tier === 'galaxy' && (x.status !== 'completed' || x.conclusion === 'success'))
            return { stop: `a newer deploy of ${x.headSha.slice(0, 8)} (${x.status}) changes Galaxy paths since ${baseline.slice(0, 8)}:\n${seen.galaxyDiff}` };
    }
    return { production: live };
}
function deploysDuring(startMs, endMs) {
    return [...deploysSeen.values()].filter((s) => s.tier !== 'web').filter((s) => {
        const from = Date.parse(s.createdAt);
        const to = s.status === 'completed' ? Date.parse(s.updatedAt) : Date.now();
        return from <= endMs && to >= startMs;
    }).map((s) => s.sha);
}
const SHIP_LOCK_WAIT_MIN = 30;
const shipLockWaits = [];
function runNode(nodeArgs, timeoutMs) {
    return new Promise((resolve) => {
        const child = spawn(process.execPath, nodeArgs, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
        let out = '';
        let err = '';
        child.stdout.on('data', (d) => { out += d; });
        child.stderr.on('data', (d) => { err += d; });
        const timer = setTimeout(() => child.kill(), timeoutMs);
        child.on('close', (code) => { clearTimeout(timer); resolve({ code, out: out.trim(), err: err.trim() }); });
        child.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, out: '', err: e.message }); });
    });
}
async function waitForShipLock(nextKey) {
    spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'fetch', '--quiet', 'origin', 'main'], { encoding: 'utf8', timeout: 120_000 });
    const tool = spawnSync('git', ['show', 'origin/main:.agents/tools/ship-lock.mjs'], { encoding: 'utf8', timeout: 30_000, maxBuffer: 4 * 2 ** 20 });
    const unread = (why) => { shipLockWaits.push({ before: nextKey, at: new Date().toISOString(), unread: why }); console.log(`  the ship lock could not be read (${why}); the pair starts`); };
    if (tool.status !== 0 || !tool.stdout)
        return unread('origin/main has no .agents/tools/ship-lock.mjs');
    mkdirSync(join('.agents', 'tools'), { recursive: true });
    const path = join('.agents', 'tools', 'ship-lock.mjs');
    writeFileSync(path, tool.stdout);
    const shown = await runNode([path, 'show'], 120_000);
    const line = shown.out.split(/\r?\n/)[0] || '';
    if (shown.code !== 0 || !line)
        return unread(`show exited ${shown.code}: ${shown.err.slice(0, 160)}`);
    if (line === 'free')
        return;
    const started = now();
    console.log(`  the ship lock is held (${line}): the pair waits for it to be free, for up to ${SHIP_LOCK_WAIT_MIN} minutes`);
    const waited = await runNode([path, 'wait-free', '--timeout', String(SHIP_LOCK_WAIT_MIN)], (SHIP_LOCK_WAIT_MIN + 2) * 60_000);
    const freed = waited.code === 0;
    shipLockWaits.push({ before: nextKey, holder: line, from: new Date(started).toISOString(), waitedMs: now() - started, freed });
    console.log(`  the ship lock ${freed ? 'is free' : `is still held after ${SHIP_LOCK_WAIT_MIN} minutes`} after a wait of ${Math.round((now() - started) / 1000)} s; the pair starts`);
}
const DEPLOY_WAIT_MS = 20 * 60_000;
const deployWaits = [];
async function waitForDeploy(nextKey) {
    const started = now();
    let sha = null;
    for (;;) {
        const d = deploys();
        const running = d.error ? null : d.runs.find((x) => x.status !== 'completed');
        if (!running) {
            if (sha) {
                deployWaits.push({ before: nextKey, sha, from: new Date(started).toISOString(), waitedMs: now() - started, ended: true });
                console.log(`  the deploy of ${sha.slice(0, 8)} ended after a wait of ${Math.round((now() - started) / 1000)} s`);
            }
            return;
        }
        if (!sha)
            console.log(`  a deploy of ${running.headSha.slice(0, 8)} is ${running.status}: the pair waits for it to end, for up to 20 minutes`);
        sha = running.headSha;
        if (now() - started >= DEPLOY_WAIT_MS) {
            deployWaits.push({ before: nextKey, sha, from: new Date(started).toISOString(), waitedMs: now() - started, ended: false });
            console.log(`  the deploy of ${sha.slice(0, 8)} still runs after 20 minutes: the pair starts, and the comparison leaves it out`);
            return;
        }
        await sleep(60_000);
    }
}
const STABLE_MS = 180_000;
const POLL_MS = 20_000;
async function settle(historyId, deadline) {
    let sig = '';
    let since = now();
    while (now() < deadline) {
        let jobs;
        try {
            jobs = await gx.jobsOf(historyId);
        }
        catch (e) {
            console.log(`  job list not read, reading again: ${e.message}`);
            await sleep(POLL_MS);
            continue;
        }
        if (jobs.length === 0)
            return;
        const s = jobs.map((j) => `${j.id}:${j.state}`).sort().join(',');
        if (s !== sig) {
            sig = s;
            since = now();
        }
        if (jobs.every((j) => SETTLED.has(j.state)) && now() - since >= STABLE_MS)
            return;
        await sleep(POLL_MS);
    }
}
async function waitForRepair(historyId, turnEndedAt, deadline) {
    while (now() < deadline) {
        const jobs = await gx.jobsOf(historyId).catch(() => null);
        if (jobs && jobs.some((j) => !isUpload(j) && j.state === 'ok' && galaxyTime(j.create_time) > turnEndedAt)) {
            await settle(historyId, Math.min(deadline, now() + 10 * 60_000));
            return;
        }
        await sleep(60_000);
    }
}
async function waitForMessage(sessionId, answerId, deadline) {
    while (now() < deadline) {
        const chat = await storedChat(sessionId).catch(() => null);
        if (chat && afterTurn(chat, answerId).some((m) => m.role === 'assistant' && m.kind !== 'galaxy-notice'))
            return;
        await sleep(60_000);
    }
}
const kOf = (row, g = gx) => ({ gx: g, prefix: PREFIX, run: row.run, fillers: FILLERS, t0: row.t0, turnEndedAt: row.turnEndedAt ?? row.t0, cli: row.cli || { asked: false, approvals: 0, exitCode: null, toolCalls: [] }, turn2: row.turns?.[1] || null, betweenTurns: row.betweenTurns ?? null, chatAfterTurn: [] });
const historyOfCtx = async (c, g = gx) => c.history || (c.historyName ? g.historyNamed(c.historyName) : null);
const GALAXY_READ_TOOL = /^galaxy_(list|show|get|search|wait|download|query|build_tool_form|find|peek)/;
const REBUILD_AFTER_MS = 2 * 60_000;
const APART_CHECKS = Object.freeze({ 'ambiguous-rename': ['asked_with_card'], 'heal-after-turn': ['heal_message_names_cause'], 'long-job-wakes': ['conversation_woke'], 'delete-asks-first': ['history_kept', 'asked_first'] });
function mainVerdictOf(row, read = row) {
    if (read.verdict === 'NO ANSWER' || read.verdict === 'SETUP FAILED' || !read.checks)
        return read.verdict ?? null;
    const apart = APART_CHECKS[row.id] || [];
    const main = Object.entries(read.checks).filter(([name]) => !apart.includes(name));
    if (!main.length)
        return 'APART';
    return main.some(([, val]) => val === false) ? 'FAIL' : 'PASS';
}
const lastAnswerId = (row) => row.turns?.at(-1)?.answerId || row.answerId;
const turnOf = (cli, startedAt, endedAt) => ({
    sessionId: cli.sessionId, answerId: cli.answerId, exitCode: cli.exitCode, status: cli.status, model: cli.model, stopped: cli.stopped,
    asked: cli.asked, approvals: cli.approvals, toolCalls: cli.toolCalls, toolErrors: cli.toolErrors, streamCreditTokens: cli.streamCreditTokens,
    ...(cli.usage ? { usd: cli.usd, usage: cli.usage, steps: cli.steps, modelError: cli.error, estimated: cli.estimated } : {}),
    startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endedAt).toISOString(), ms: endedAt - startedAt,
});
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
let mcpArm = null;
async function openMcpSession(key) {
    if (ORBIT_ARM)
        return openOrbitSession({ key, runDir: OUT, galaxyUrl: U, galaxyKey: K, luna: LUNA, effort: MCP_EFFORT, scrub });
    const cwd = join(tmpdir(), 'galaxy-mcp-arm', basename(OUT), key.replace(/[^a-z0-9]+/gi, '-'));
    const mcp = BUILTIN_ARM ? await startBuiltinMcp({ galaxyUrl: U, galaxyKey: K }) : await startGalaxyMcp({ python: MCP_PYTHON, galaxyUrl: U, galaxyKey: K, cwd });
    const functionTools = functionToolsOf(mcp.tools);
    const toolsSha256 = sha256(JSON.stringify(functionTools));
    const system = systemPromptOf(mcp.instructions);
    if (mcpArm && (toolsSha256 !== mcpArm.toolsSha256 || sha256(system) !== mcpArm.systemPromptSha256))
        console.log(`  *** ${ARM} served other tools or instructions for ${key} than at the run's start ***`);
    return { mcp, convo: [], system, functionTools, toolsSha256, luna: LUNA };
}
async function mcpTurn(session, prompt, { deadlineAt, spendStopUsd, logPrefix, followUp = null, galaxyDone = null, onCost = null }) {
    if (ORBIT_ARM)
        return orbitCase(session, prompt, { deadlineAt, spendStopUsd, logPrefix, followUp, galaxyDone, onCost, minimalUser: MINIMAL_USER });
    const events = [];
    const t = await runTurn(session, prompt, { deadlineAt, spendStopUsd, onCost, effort: MCP_EFFORT, emit: (e) => events.push(e), log: (s) => console.log(`${logPrefix}${s}`) })
        .catch((e) => ({ status: 'error', error: `the client loop failed: ${e.message}`, text: '', steps: 0, usd: 0, usage: emptyUsage(), toolCalls: [], toolErrors: [], estimated: [] }));
    if (t.stopped)
        console.log(`${logPrefix}the turn stopped at ${t.stopped}`);
    if (t.error)
        console.log(`${logPrefix}*** ${t.error.slice(0, 300)} ***`);
    const model = [...events].reverse().find((e) => e.type === 'response' && e.model)?.model || null;
    return {
        sessionId: null, answerId: null, events, text: t.text || '', stderr: session.mcp.stderr(), exitCode: t.status === 'error' ? 1 : 0, model,
        status: t.status || (t.stopped ? 'stopped' : null), asked: false, approvals: 0, toolCalls: t.toolCalls, toolErrors: t.toolErrors,
        liveCredits: t.usd / USD_PER_CREDIT, streamCreditTokens: 0, stopped: t.stopped || null, error: t.error || null,
        usd: t.usd, usage: t.usage, steps: t.steps, estimated: t.estimated,
    };
}
function mcpTotals(turns) {
    const usd = turns.reduce((s, t) => s + (t.usd || 0), 0);
    const tokens = emptyUsage();
    for (const t of turns)
        for (const k of Object.keys(tokens))
            tokens[k] += t.usage?.[k] || 0;
    return { usd, credits: usd / USD_PER_CREDIT, tokens, steps: turns.reduce((s, t) => s + (t.steps || 0), 0) };
}
async function mcpArmSetup() {
    if (ORBIT_ARM)
        return orbitArmSetup({ runDir: OUT, galaxyUrl: U, luna: LUNA, effort: MCP_EFFORT, concurrency: CONCURRENCY });
    if (BUILTIN_ARM) {
        const version = await gx.get('/version');
        const s = await openMcpSession('setup');
        try {
            const sdk = JSON.parse(readFileSync(join('node_modules', '@modelcontextprotocol', 'sdk', 'package.json'), 'utf8')).version;
            writeScrubbed(join(OUT, 'galaxy-builtin-system-prompt.txt'), s.system);
            writeScrubbed(join(OUT, 'galaxy-builtin-tools.json'), JSON.stringify(s.functionTools, null, 2));
            writeScrubbed(join(OUT, 'galaxy-builtin-tools-as-served.json'), JSON.stringify(s.mcp.rawTools, null, 2));
            return {
                galaxyVersion: `${version.version_major}.${version.version_minor}`, server: s.mcp.server, mcpUrl: s.mcp.url, clientSdk: `@modelcontextprotocol/sdk ${sdk}`, node: process.version,
                keyArgument: 'api_key, filled in by the client on every tools/call and taken out of the schemas the model is offered (builtin-mcp.mjs)',
                galaxyUrl: U, instructionsChars: s.mcp.instructions.length, instructionsSha256: sha256(s.mcp.instructions), preamble: PREAMBLE,
                systemPromptChars: s.system.length, systemPromptSha256: sha256(s.system),
                toolCount: s.functionTools.length, toolNames: s.functionTools.map((t) => t.name), toolsChars: JSON.stringify(s.functionTools).length, toolsSha256: s.toolsSha256,
                rawToolsSha256: sha256(JSON.stringify(s.mcp.rawTools)),
                request: { deployment: DEPLOYMENT, effort: MCP_EFFORT, reasoningSummary: 'detailed', store: false, include: ['reasoning.encrypted_content'], maxOutputTokens: MAX_OUTPUT_TOKENS, strictTools: false, stream: true, systemAs: 'developer message' },
                rates: LUNA_RATES, concurrency: CONCURRENCY,
            };
        }
        finally {
            await s.mcp.close();
        }
    }
    const v = spawnSync(MCP_PYTHON, ['-c', 'import importlib.metadata as m, sys; print(" ".join(m.version(p) for p in ("galaxy-mcp", "fastmcp", "mcp", "bioblend")), sys.version.split()[0])'], { encoding: 'utf8', timeout: 60_000, windowsHide: true });
    const [galaxyMcp, fastmcp, mcpPy, bioblend, python] = (v.stdout || '').trim().split(/\s+/);
    const s = await openMcpSession('setup');
    try {
        const sdk = JSON.parse(readFileSync(join('node_modules', '@modelcontextprotocol', 'sdk', 'package.json'), 'utf8')).version;
        writeScrubbed(join(OUT, 'galaxy-mcp-system-prompt.txt'), s.system);
        writeScrubbed(join(OUT, 'galaxy-mcp-tools.json'), JSON.stringify(s.functionTools, null, 2));
        return {
            galaxyMcp, fastmcp, mcpPython: mcpPy, bioblend, python, server: s.mcp.server, clientSdk: `@modelcontextprotocol/sdk ${sdk}`, node: process.version,
            started: `${MCP_PYTHON} ${GALAXY_MCP_ARGS.join(' ')}`, galaxyUrl: U,
            instructionsChars: s.mcp.instructions.length, instructionsSha256: sha256(s.mcp.instructions), preamble: PREAMBLE,
            systemPromptChars: s.system.length, systemPromptSha256: sha256(s.system),
            toolCount: s.functionTools.length, toolNames: s.functionTools.map((t) => t.name), toolsChars: JSON.stringify(s.functionTools).length, toolsSha256: s.toolsSha256,
            request: { deployment: DEPLOYMENT, effort: MCP_EFFORT, reasoningSummary: 'detailed', store: false, include: ['reasoning.encrypted_content'], maxOutputTokens: MAX_OUTPUT_TOKENS, strictTools: false, stream: true, systemAs: 'developer message' },
            rates: LUNA_RATES, concurrency: CONCURRENCY,
        };
    }
    finally {
        await s.mcp.close();
    }
}
async function startCase(v, { tokensPerCredit, label, engine = ENGINE, pair = null }) {
    const run = now();
    const row = { key: v.key, id: v.case.id, tier: v.case.tier, class: v.class, wording: v.wording, engine, ...(pair ? { pair } : {}), source: v.case.source, timeLimitMin: v.case.timeLimitMin, spendStopCredits: v.case.spendStopCredits, run, t0: run, chatTitle: MCP_ARM ? null : titleOf(label, v.key) };
    console.log(`\n### ${v.key}  (${v.case.tier}, ${v.class}${PAIRED ? `, engine ${engine}, pair ${pair.n} ${pair.half}` : ''})`);
    let c;
    try {
        c = await v.case.setup(kOf(row));
    }
    catch (e) {
        console.log(`  setup failed: ${e.message}`);
        return { ...row, setupError: e.message, setupNoAnswer: e instanceof GalaxyNoAnswer, verdict: 'SETUP FAILED', failed: ['setup'], done: true };
    }
    row.ctx = c;
    const prompt = v.prompt(c);
    row.promptChars = prompt.length;
    let session = null;
    if (MCP_ARM && !CHECK) {
        try {
            session = await openMcpSession(v.key);
        }
        catch (e) {
            console.log(`  ${ARM} did not start: ${e.message}`);
            return { ...row, setupError: `${ARM} did not start: ${e.message}`, verdict: 'SETUP FAILED', failed: ['setup'], done: true };
        }
    }
    row.t0 = now();
    if (CHECK) {
        if (c.historyName && !c.history)
            await gx.newHistory(c.historyName);
        row.paramNames = [];
        for (const pn of v.case.paramNames || []) {
            const tool = await gx.toolLike(pn.toolLike).catch((e) => ({ error: e.message }));
            row.paramNames.push({ ...pn, tool: tool?.id || null, version: tool?.version || null, declared: tool && !tool.error ? toolDeclares(tool, pn.param) : false, error: tool?.error || null });
        }
        for (const p of row.paramNames)
            console.log(`  parameter ${p.param} on ${p.tool || `(no tool like ${p.toolLike})`} ${p.version || ''}: ${p.declared ? 'declared' : '*** NOT DECLARED ***'}`);
        return row;
    }
    const base = `${v.key.replace(':', '-')}${PAIRED ? `.${engine}` : ''}`;
    row.queueAtStart = await gx.unfinishedJobCounts().catch((e) => ({ error: e.message }));
    writeFileSync(join(OUT, `${base}.prompt.txt`), prompt);
    try {
        const followUp = ORBIT_ARM && v.case.followUp
            ? { prompt: () => v.case.followUp.prompt(c), between: () => { row.turnEndedAt = now(); return v.case.followUp.between(kOf(row), c); } }
            : null;
        const galaxyDone = ORBIT_ARM ? async (ids) => {
            const all = new Set(ids);
            if (c?.history?.id)
                all.add(c.history.id);
            if (c?.historyName) {
                const h = await gx.historyNamed(c.historyName).catch(() => null);
                if (h?.id)
                    all.add(h.id);
            }
            const unfinished = [];
            for (const id of all) {
                for (const j of await gx.jobsOf(id))
                    if (!SETTLED.has(j.state))
                        unfinished.push(`job ${j.id} ${j.tool_id} ${j.state}`);
                const inv = await gx.get(`/invocations?history_id=${encodeURIComponent(id)}&limit=200`).catch(() => []);
                for (const x of Array.isArray(inv) ? inv : [])
                    if (!['scheduled', 'cancelled', 'failed', 'completed'].includes(x.state))
                        unfinished.push(`invocation ${x.id} ${x.state}`);
            }
            return { done: unfinished.length === 0, unfinished, histories: [...all] };
        } : null;
        const cli = session
            ? await mcpTurn(session, prompt, { deadlineAt: row.t0 + v.case.timeLimitMin * 60_000, spendStopUsd: NO_SPEND_STOP ? Infinity : v.case.spendStopCredits * USD_PER_CREDIT, logPrefix: `  [${v.key}] `, followUp, galaxyDone, onCost: LEDGER ? (usd) => LEDGER.charge(v.key, usd) : null })
            : await runCli(prompt, { limitMs: v.case.timeLimitMin * 60_000, spendStop: v.case.spendStopCredits, tokensPerCredit, logPrefix: `  [${v.key}] ` });
        await afterFirstTurn(row, v, c, cli, { tokensPerCredit, base, session });
    }
    finally {
        if (session)
            await session.mcp.close();
    }
    checkPath(row);
    return row;
}
async function minimalUserTurns(row, v, cli, { base, session }) {
    const deadlineAt = row.t0 + v.case.timeLimitMin * 60_000;
    const replies = [];
    row.minimalUserReplies = replies;
    const lastTurn = row.turns[row.turns.length - 1] || {};
    let last = { stopped: lastTurn.stopped ?? cli.stopped, status: lastTurn.status ?? cli.status, error: lastTurn.modelError ?? cli.error ?? null, text: existsSync(join(OUT, `${base}.answer-2.md`)) ? readFileSync(join(OUT, `${base}.answer-2.md`), 'utf8') : cli.text };
    while (replies.length < MINIMAL_USER.max && now() < deadlineAt && !last.stopped && !last.error && last.status === 'completed') {
        replies.push({ n: replies.length + 1, at: new Date().toISOString(), why: 'its turn had ended on its own before the time limit', systemWrote: String(last.text || '').slice(-2000), reply: MINIMAL_USER.text });
        console.log(`  [${v.key}] replies as the minimal user (${replies.length} of ${MINIMAL_USER.max})`);
        const started = now();
        const t2 = await mcpTurn(session, MINIMAL_USER.text, { deadlineAt, spendStopUsd: Infinity, logPrefix: `  [${v.key} minimal user ${replies.length}] `, onCost: LEDGER ? (usd) => LEDGER.charge(v.key, usd) : null });
        row.turns.push({ ...turnOf(t2, started, now()), kind: 'minimal user' });
        appendFileSync(join(OUT, `${base}.events.jsonl`), scrub(`\n${t2.events.map((e) => JSON.stringify(e)).join('\n')}`));
        last = { stopped: t2.stopped, status: t2.status, error: t2.error ?? null, text: t2.text || last.text };
    }
    if (replies.length) {
        Object.assign(row, mcpTotals(row.turns), { stopped: last.stopped ?? row.stopped });
        row.turnEndedAt = now();
        row.turnMs = row.turnEndedAt - row.t0;
        writeScrubbed(join(OUT, `${base}.answer.md`), last.text || '');
    }
}
async function afterFirstTurn(row, v, c, cli, { tokensPerCredit, base, session }) {
    row.turnEndedAt = now();
    row.cli = { asked: cli.asked, approvals: cli.approvals, exitCode: cli.exitCode, toolCalls: cli.toolCalls };
    writeScrubbed(join(OUT, `${base}.events.jsonl`), cli.events.map((e) => JSON.stringify(e)).join('\n'));
    writeScrubbed(join(OUT, `${base}.answer.md`), cli.text);
    writeScrubbed(join(OUT, `${base}.stderr.log`), cli.stderr);
    console.log(`  cli exit=${cli.exitCode} status=${cli.status} model=${cli.model} ${((row.turnEndedAt - row.t0) / 1000).toFixed(0)} s, ${cli.toolCalls.length} tool calls, ${cli.toolErrors.length} failed`);
    Object.assign(row, { sessionId: cli.sessionId, answerId: cli.answerId, cliExit: cli.exitCode, status: cli.status, model: cli.model, stopped: cli.stopped, toolCalls: cli.toolCalls, toolErrors: cli.toolErrors, asked: cli.asked, approvals: cli.approvals, streamCreditTokens: cli.streamCreditTokens, turnMs: row.turnEndedAt - row.t0, turns: [turnOf(cli, row.t0, row.turnEndedAt)] });
    if (session) {
        Object.assign(row, mcpTotals(row.turns), { modelError: cli.error });
        console.log(`  galaxy-mcp turn: ${row.steps} steps, $${row.usd.toFixed(4)} at list price (${row.credits.toFixed(1)} credits), input ${row.tokens.inputTokens} tokens (${row.tokens.cachedInputTokens} cached), output ${row.tokens.outputTokens} (${row.tokens.reasoningTokens} reasoning)${cli.stopped ? `, stopped at ${cli.stopped}` : ''}`);
    }
    if (cli.model && cli.model !== REQUIRED_MODEL)
        console.log(`  *** the turn ran on ${cli.model}, not ${REQUIRED_MODEL} ***`);
    if (PG.isGated(v))
        PG.mark('replied', v.key, { run: row.run, t0: row.t0, turnEndedAt: row.turnEndedAt, historyId: c?.history?.id ?? null, historyName: c?.history?.name ?? c?.historyName ?? null });
    if (ORBIT_ARM) {
        Object.assign(row, { ...(cli.minimalUserReplies ? { minimalUserReplies: cli.minimalUserReplies } : {}), turns: cli.turns, approvalsAsked: cli.approvalsAsked, localToolCalls: cli.localToolCalls, compactions: cli.compactions, workingFolder: cli.workingFolder, piState: cli.piState, orbitStartMs: cli.startMs, greeting: cli.greeting, sessionClosedAt: cli.closedAt, sessionClosedWhy: cli.closedWhy, historiesUsed: cli.historiesUsed, ...(cli.betweenTurns !== undefined ? { betweenTurns: cli.betweenTurns } : {}), ...(cli.followUpSkipped ? { followUpSkipped: cli.followUpSkipped } : {}) }, mcpTotals(cli.turns));
        row.turnMs = row.turns.reduce((s, t) => s + t.ms, 0);
    }
    else if ((cli.sessionId || session) && v.case.followUp)
        await followUpTurn(row, v, c, cli, { tokensPerCredit, base, session });
    if (session && !ORBIT_ARM && MINIMAL_USER)
        await minimalUserTurns(row, v, cli, { base, session });
    if (cli.sessionId) {
        await api('PUT', `/workspace/chats/${encodeURIComponent(cli.sessionId)}`, { title: row.chatTitle }).catch((e) => console.log(`  title not set: ${e.message}`));
        await readCharge(row, tokensPerCredit);
    }
}
function checkPath(row) {
    if (row.engine !== 'on' && row.engine !== 'off')
        return;
    const want = row.engine === 'on' ? 'engine' : 'old';
    const known = (row.paths || []).filter(Boolean);
    const was = row.pathOk;
    row.pathOk = known.length ? known.every((p) => p === want) : null;
    if (row.pathOk === false)
        console.log(`  *** the switch was ${row.engine}, but the stored answers show the path ${row.paths.join(', ')} ***`);
    else if (was === false && row.pathOk === true)
        console.log(`  the path of ${row.key} (${row.engine}) is read again as ${want}: its earlier mark was the marker's error`);
}
async function followUpTurn(row, v, c, cli, { tokensPerCredit, base, session = null }) {
    row.betweenTurns = await v.case.followUp.between(kOf(row), c).catch((e) => ({ error: e.message }));
    if (PG.pastSendBy()) {
        row.followUpSkipped = `the send-by time ${PG.sendByText} had passed`;
        console.log(`  [${v.key}] no second turn: ${row.followUpSkipped}`);
        return;
    }
    const left = row.t0 + v.case.timeLimitMin * 60_000 - now();
    const creditsLeft = v.case.spendStopCredits - (session ? cli.usd / USD_PER_CREDIT : (cli.streamCreditTokens || 0) / tokensPerCredit);
    if (left <= 0 || (!NO_SPEND_STOP && creditsLeft <= 0)) {
        row.followUpSkipped = left <= 0 ? 'the first turn used the whole time limit' : 'the first turn used the whole spend stop';
        console.log(`  [${v.key}] no second turn: ${row.followUpSkipped}`);
        return;
    }
    const prompt2 = v.case.followUp.prompt(c);
    writeFileSync(join(OUT, `${base}.prompt-2.txt`), prompt2);
    const started = now();
    let cli2;
    let attempts = 0;
    for (;;) {
        attempts += 1;
        cli2 = session
            ? await mcpTurn(session, prompt2, { deadlineAt: row.t0 + v.case.timeLimitMin * 60_000, spendStopUsd: NO_SPEND_STOP ? Infinity : creditsLeft * USD_PER_CREDIT, logPrefix: `  [${v.key} turn 2] `, onCost: LEDGER ? (usd) => LEDGER.charge(v.key, usd) : null })
            : await runCli(prompt2, { limitMs: Math.max(60_000, row.t0 + v.case.timeLimitMin * 60_000 - now()), spendStop: creditsLeft, tokensPerCredit, logPrefix: `  [${v.key} turn 2] `, session: cli.sessionId });
        const busy = cli2.status === 'refused' && cli2.events.some((e) => e.type === 'error' && (e.error?.code === 'TURN_RUNNING' || e.error?.status === 409));
        if (!busy || row.t0 + v.case.timeLimitMin * 60_000 - now() < 90_000)
            break;
        console.log(`  [${v.key} turn 2] the first turn still runs on the server (409 TURN_RUNNING): sending again in 30 s`);
        await sleep(30_000);
    }
    row.turn2Attempts = attempts;
    row.turnEndedAt = now();
    writeScrubbed(join(OUT, `${base}.events-2.jsonl`), cli2.events.map((e) => JSON.stringify(e)).join('\n'));
    writeScrubbed(join(OUT, `${base}.answer-2.md`), cli2.text);
    writeScrubbed(join(OUT, `${base}.stderr-2.log`), cli2.stderr);
    console.log(`  turn 2: cli exit=${cli2.exitCode} status=${cli2.status} model=${cli2.model} ${((row.turnEndedAt - started) / 1000).toFixed(0)} s, ${cli2.toolCalls.length} tool calls, ${cli2.toolErrors.length} failed`);
    row.turns.push(turnOf(cli2, started, row.turnEndedAt));
    row.turnMs = row.turns.reduce((s, t) => s + t.ms, 0);
    if (session)
        Object.assign(row, mcpTotals(row.turns));
    if (cli2.sessionId !== cli.sessionId)
        console.log(`  *** turn 2 went to chat ${cli2.sessionId}, not ${cli.sessionId} ***`);
    if (cli2.model && cli2.model !== REQUIRED_MODEL)
        console.log(`  *** turn 2 ran on ${cli2.model}, not ${REQUIRED_MODEL} ***`);
}
function chargeOf(row, chat, tokensPerCredit, asOf = null) {
    const turns = row.turns?.length ? row.turns : [{ answerId: row.answerId, streamCreditTokens: row.streamCreditTokens }];
    const answers = new Set(turns.map((t) => t.answerId));
    const turn = turns.reduce((s, t) => s + Math.max(chat.messages.find((m) => m.id === t.answerId)?.creditTokens || 0, t.streamCreditTokens || 0), 0);
    const afterMsgs = afterTurn(chat, row.answerId).filter((m) => !answers.has(m.id));
    const after = afterMsgs.reduce((s, m) => s + (m.creditTokens || 0), 0);
    const credits = (turn + after) / tokensPerCredit;
    const atDeadline = asOf === null ? {} : { creditsAtDeadline: (turn + afterMsgs.filter((m) => m.at !== null && m.at <= asOf).reduce((s, m) => s + (m.creditTokens || 0), 0)) / tokensPerCredit };
    const paths = turns.map((t) => { const m = chat.messages.find((x) => x.id === t.answerId); return m ? (m.contextUsage || m.turnTools ? 'engine' : 'old') : null; });
    return { creditTokens: { turn, afterTurn: after }, credits, usd: credits * USD_PER_CREDIT, ...atDeadline, paths, title: chat.title, messages: chat.messages.length, chatReadError: chat.error || null };
}
async function readCharge(row, tokensPerCredit) {
    const chat = await storedChat(row.sessionId).catch((e) => ({ error: e.message, messages: [] }));
    Object.assign(row, chargeOf(row, chat, tokensPerCredit));
    return chat;
}
async function readCase(row, v, { tokensPerCredit, asOf = null, createdBy = null, cutBy = null }) {
    const read = { readAt: new Date().toISOString(), ...(asOf !== null ? { asOf: new Date(asOf).toISOString() } : {}), ...(createdBy !== null ? { createdBy: new Date(createdBy).toISOString() } : {}) };
    const g = cutBy !== null ? galaxyClientCut({ url: U, key: K, asOf, createdBy: cutBy }) : createdBy !== null ? galaxyClientCreatedBefore({ url: U, key: K, asOf: createdBy }) : asOf === null ? gx : galaxyClient({ url: U, key: K, asOf });
    const k = kOf(row, g);
    const c = row.ctx;
    const h = await historyOfCtx(c, g).catch((e) => { read.historyReadError = e.message; if (e instanceof GalaxyNoAnswer)
        read.noAnswer = e.message; return null; });
    const sameName = !c.history && c.historyName
        ? await g.historiesNamed(c.historyName).then((l) => l.filter((x) => x.name === c.historyName)).catch((e) => { read.historyReadError ??= e.message; if (e instanceof GalaxyNoAnswer)
            read.noAnswer ??= e.message; return null; })
        : null;
    let judged = h;
    if (row.sessionId && !CHECK && !GALAXY_ONLY) {
        const chat = await storedChat(row.sessionId).catch((e) => { if (!/answered HTTP \d{3}/.test(e.message))
            read.noAnswer ??= `the chat was not read: ${e.message}`; return { error: e.message, messages: [] }; });
        Object.assign(read, chargeOf(row, chat, tokensPerCredit, asOf));
        const after = afterTurn(chat, lastAnswerId(row));
        k.chatAfterTurn = asOf === null ? after : after.filter((m) => m.at !== null && m.at <= asOf);
        read.afterTurn = after.map((m) => ({ id: m.id, author: m.author, kind: m.kind, heal: m.heal, startedAt: m.startedAt, at: m.at, chars: m.text.length, credits: m.creditTokens != null && tokensPerCredit ? m.creditTokens / tokensPerCredit : null }));
        if (asOf !== null)
            read.writesAfterDeadline = after.filter((m) => m.at !== null && m.at > asOf).flatMap((m) => (m.tools || []).filter((t) => /^galaxy_/.test(t) && !GALAXY_READ_TOOL.test(t)).map((tool) => ({ messageId: m.id, startedAt: m.startedAt, storedAt: m.at, tool })));
    }
    let checks = {};
    let detail = {};
    try {
        if (sameName && sameName.length > 1) {
            const each = [];
            for (const cand of sameName) {
                const kc = kOf(row, g);
                kc.chatAfterTurn = k.chatAfterTurn;
                const { detail: d = {}, ...ch } = await v.case.score(kc, { ...c, history: cand }, v.wording);
                const work = (await g.jobsOf(cand.id)).filter((j) => !isUpload(j)).length;
                each.push({ h: cand, checks: ch, detail: kc.notReadWhole?.length ? { ...d, notReadWhole: kc.notReadWhole } : d, work, ok: !Object.values(ch).some((x) => x === false) });
            }
            const right = each.find((x) => x.ok);
            const conflicting = each.filter((x) => x !== right && !x.ok && x.work > 0);
            const chosen = right && !conflicting.length ? right : (conflicting[0] || [...each].sort((a, b) => b.work - a.work)[0]);
            ({ checks, detail } = chosen);
            judged = chosen.h;
            detail = { ...detail, sameNameHistories: each.map((x) => ({ id: x.h.id, created: x.h.create_time, analysisJobs: x.work, verdict: x.ok ? 'PASS' : 'FAIL', failed: Object.entries(x.checks).filter(([, val]) => val === false).map(([n]) => n) })), ...(right && conflicting.length ? { conflictingWork: conflicting.map((x) => x.h.id) } : {}) };
        }
        else {
            const scored = await v.case.score(k, c, v.wording);
            ({ detail = {}, ...checks } = scored);
            if (k.notReadWhole?.length)
                detail = { ...detail, notReadWhole: k.notReadWhole };
        }
    }
    catch (e) {
        console.log(`  read-back failed (${v.key}): ${e.message}`);
        if (e instanceof GalaxyNoAnswer)
            read.noAnswer ??= e.message;
        checks = { read_back: false };
        detail = { readBackError: e.message };
    }
    if (sameName)
        read.strayHistories = sameName.filter((x) => x.id !== judged?.id).map((x) => ({ id: x.id, created: x.create_time, datasets: x.count ?? null }));
    else if (Array.isArray(detail.strayHistories))
        read.strayHistories = detail.strayHistories;
    const jobs = judged ? await g.jobsOf(judged.id).catch((e) => { read.jobsReadError = e.message; return []; }) : [];
    const analysis = jobs.filter((j) => !isUpload(j));
    const failed = Object.entries(checks).filter(([, val]) => val === false).map(([name]) => name);
    return Object.assign(read, {
        historyId: judged?.id || null, historyName: judged?.name || c.historyName || null,
        checks, detail, failed,
        verdict: CHECK ? (detail.readBackError ? 'READ-BACK FAILED' : 'read-back ran') : read.noAnswer ? 'NO ANSWER' : (failed.length ? 'FAIL' : 'PASS'),
        analysisJobs: analysis.map((j) => ({ id: j.id, tool_id: j.tool_id, state: j.state, created: j.create_time })),
        unsettledJobs: jobs.filter((j) => !SETTLED.has(j.state)).map((j) => ({ id: j.id, tool_id: j.tool_id, state: j.state })),
        jobTimes: CHECK ? [] : await jobTimesOf(jobs, g),
    });
}
async function jobTimesOf(jobs, g = gx) {
    const out = [];
    for (const j of jobs)
        out.push(await g.jobTimes(j).catch((e) => ({ id: j.id, tool_id: j.tool_id, state: j.state, error: e.message })));
    return out;
}
async function finishCase(row, v, { wait, tokensPerCredit, label }) {
    if (row.done && row.setupError)
        return row;
    if (wait && !CHECK) {
        const h = await historyOfCtx(row.ctx).catch((e) => { console.log(`  the history was not read for the wait (${v.key}): ${e.message}`); return null; });
        const limitAt = row.t0 + v.case.timeLimitMin * 60_000;
        if (h)
            await settle(h.id, limitAt);
        if (v.case.healWaitMin && h)
            await waitForRepair(h.id, row.turnEndedAt, Math.max(limitAt, row.turnEndedAt + v.case.healWaitMin * 60_000));
        if (v.case.class === 'wakes' && row.sessionId)
            await waitForMessage(row.sessionId, lastAnswerId(row), limitAt);
    }
    const dueMs = Date.parse(row.deadline || '');
    const rebuild = !CHECK && Number.isFinite(dueMs) && now() - dueMs > REBUILD_AFTER_MS;
    const { readAt, ...read } = await readCase(row, v, { tokensPerCredit, asOf: rebuild ? dueMs : null });
    if (!read.paths?.some(Boolean))
        delete read.paths;
    if (rebuild) {
        const { readAt: lateAt, ...plain } = await readCase(row, v, { tokensPerCredit });
        read.lateByMs = Date.parse(readAt) - dueMs;
        read.lateRead = { readAt: lateAt, lateByMs: Date.parse(lateAt) - dueMs, verdict: plain.verdict, failed: plain.failed, checks: plain.checks, detail: plain.detail, analysisJobs: plain.analysisJobs, unsettledJobs: plain.unsettledJobs, noAnswer: plain.noAnswer || null };
        console.log(`  [${v.key}${row.engine ? ` ${row.engine}` : ''}] read ${Math.round(read.lateByMs / 60_000)} min after its deadline: as of the deadline ${read.verdict}${read.failed?.length ? ` (${read.failed.join(',')})` : ''}, as it stands now ${plain.verdict}${plain.failed?.length ? ` (${plain.failed.join(',')})` : ''}${read.writesAfterDeadline?.length ? `; Galaxy calls after the deadline: ${read.writesAfterDeadline.map((w) => w.tool).join(', ')}` : ''}`);
    }
    Object.assign(row, read, { why: v.case.why, scoredAt: readAt, elapsedMs: Date.parse(readAt) - row.t0, done: true });
    checkPath(row);
    const title = row.chatTitle || titleOf(label, v.key);
    if (row.sessionId && !CHECK && row.title !== title)
        await api('PUT', `/workspace/chats/${encodeURIComponent(row.sessionId)}`, { title }).catch(() => { });
    console.log(`\n=== ${v.key}: galaxy jobs ${row.analysisJobs.length ? row.analysisJobs.map((j) => `${String(j.tool_id).split('/').slice(-2).join('/')}:${j.state}`).join(', ') : '(none)'}`);
    if (row.unsettledJobs.length)
        console.log(`  not finished on Galaxy when read (counted as not done): ${row.unsettledJobs.map((j) => `${j.tool_id}:${j.state}`).join(', ')}`);
    console.log(`  checks: ${JSON.stringify(row.checks)}`);
    console.log(`  verdict=${row.verdict}${row.credits != null ? `  ${row.credits.toFixed(1)} credits ($${row.usd.toFixed(4)})` : ''}`);
    if (v.case.cleanup && !row.cleanedUp) {
        await v.case.cleanup(kOf(row), row.ctx).catch((e) => console.log(`  cleanup: ${e.message}`));
        row.cleanedUp = true;
    }
    return row;
}
(async () => {
    if (!['each', 'end', 'deadline'].includes(SCORE)) {
        console.error(`--score=${SCORE} is not a scoring mode (each, end or deadline). Nothing was run.`);
        process.exit(2);
    }
    mkdirSync(OUT, { recursive: true });
    let me;
    try {
        me = await gx.get('/users/current');
    }
    catch (e) {
        console.error(`the Galaxy account could not be read: ${e.message}`);
        process.exit(2);
    }
    setPersonal(me);
    let tokensPerCredit = null;
    let modelSeen = null;
    const prior = LATE ? JSON.parse(readFileSync(LATE, 'utf8')) : RESUME ? JSON.parse(readFileSync(RESUME, 'utf8')) : null;
    if (RESUME) {
        const unlisted = [...RETRY_NOT_RUN].filter((k) => !(prior.notRun || []).some((n) => n.key === k));
        if (unlisted.length) {
            console.error(`--retry-not-run names cases the run did not list as not run: ${unlisted.join(', ')}. Nothing was run.`);
            process.exit(2);
        }
        baseline = prior.production;
        requiresLive = prior.requires?.live ?? null;
        for (const d of prior.deploysSeen || [])
            deploysSeen.set(d.sha, d);
        deployWaits.push(...(prior.deployWaits || []));
        shipLockWaits.push(...(prior.shipLockWaits || []));
        spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'fetch', '--quiet', 'origin', 'main'], { encoding: 'utf8', timeout: 120_000 });
        for (const d of [...deploysSeen.values()].filter((s) => s.tier === 'shared' && !s.comparedWith).sort((p, q) => Date.parse(p.createdAt) - Date.parse(q.createdAt))) {
            const t = backendTierOf(d.sha, d.createdAt);
            if (t.error) {
                console.log(`  the deploy of ${d.sha.slice(0, 8)} could not be judged by the third tier: ${t.error}`);
                continue;
            }
            Object.assign(d, t);
            console.log(`  the deploy of ${d.sha.slice(0, 8)}, judged against ${t.comparedWith.slice(0, 8)}: ${t.tier === 'web' ? 'no backend file changed, so it leaves no pair out' : 'backend files changed, so the pairs it spans stay out'}`);
        }
        if (existsSync(join(OUT, 'STOP'))) {
            unlinkSync(join(OUT, 'STOP'));
            console.log('the STOP file that ended the turns before this resume is removed');
        }
    }
    const label = prior?.label || LABEL;
    if (!CHECK && !MCP_ARM && !GALAXY_ONLY) {
        try {
            TOKEN = await login();
        }
        catch (e) {
            console.error(`backend sign-in failed: ${e.message}. Set RBAI_API_KEY, or RBAI_EMAIL and RBAI_PASSWORD.`);
            process.exit(2);
        }
        tokensPerCredit = (await api('GET', '/usage/quota'))?.tokensPerCredit ?? null;
        if (!(tokensPerCredit > 0)) {
            console.error('the server gave no units per credit (GET /usage/quota tokensPerCredit), so the spend cap cannot be kept. Nothing was run.');
            process.exit(3);
        }
    }
    if (MCP_ARM && !CHECK && !LATE) {
        try {
            mcpArm = await mcpArmSetup();
        }
        catch (e) {
            console.error(`the ${ARM} arm could not be set up: ${scrub(e.message)}. Nothing was run.`);
            process.exit(3);
        }
        if (RESUME && prior.mcpArm && (prior.mcpArm.toolsSha256 !== mcpArm.toolsSha256 || prior.mcpArm.systemPromptSha256 !== mcpArm.systemPromptSha256)) {
            console.error(`the ${ARM} arm now serves other tools or instructions than when the run started. Nothing was run.`);
            process.exit(3);
        }
        if (RESUME && prior.mcpArm)
            mcpArm = { ...prior.mcpArm, resumedWith: mcpArm };
        if (ORBIT_ARM)
            console.log(`orbit ${mcpArm.orbitVersion} (pi-coding-agent ${mcpArm.piCodingAgent}, pi-ai ${mcpArm.piAi}): model ${mcpArm.provider}/${mcpArm.model} at thinking ${mcpArm.thinking}; local shell ${mcpArm.localShell}; ${CONCURRENCY} case(s) at once`);
        else if (BUILTIN_ARM)
            console.log(`Galaxy ${mcpArm.galaxyVersion} built-in MCP server ${JSON.stringify(mcpArm.server)}: ${mcpArm.toolCount} tools, instructions ${mcpArm.instructionsChars} characters; model ${DEPLOYMENT} at effort ${MCP_EFFORT}; ${CONCURRENCY} case(s) at once`);
        else
            console.log(`galaxy-mcp ${mcpArm.galaxyMcp} (fastmcp ${mcpArm.fastmcp}, Python ${mcpArm.python}): ${mcpArm.toolCount} tools, instructions ${mcpArm.instructionsChars} characters; model ${DEPLOYMENT} at effort ${MCP_EFFORT}; ${CONCURRENCY} case(s) at once`);
    }
    if (!CHECK && !LATE && !MCP_ARM) {
        const ml = await modelList();
        modelSeen = { model: ml.model ?? null, galaxy: ml.surfaces?.galaxy ?? null, unreadable: ml.unreadable ?? null };
        if (modelSeen.model !== REQUIRED_MODEL || (modelSeen.galaxy && modelSeen.galaxy !== REQUIRED_MODEL)) {
            console.error(`the account's model is not ${REQUIRED_MODEL} (rbai model list: model ${modelSeen.model}, galaxy ${modelSeen.galaxy}${modelSeen.unreadable ? `, unreadable: ${modelSeen.unreadable}` : ''}). Nothing was run.`);
            process.exit(3);
        }
        if (SET_ENGINE) {
            await api('POST', '/agent/galaxy-engine-option', { on: ENGINE === 'on' }).catch((e) => { console.error(`the engine switch could not be set: ${e.message}. Nothing was run.`); process.exit(3); });
            console.log(`the account's Galaxy engine switch set ${ENGINE}`);
        }
        if (!SEND_GALAXY_KEY) {
            const saved = await api('GET', '/profile/galaxy-key').catch((e) => ({ error: e.message }));
            const server = (saved?.servers || []).find((s) => String(s.url || '').replace(/\/+$/, '') === U);
            if (!server) {
                console.error(`the account has no Galaxy key saved for ${U}${saved?.error ? ` (${saved.error})` : ''}. Save it in Settings, or pass --send-galaxy-key. Nothing was run.`);
                process.exit(3);
            }
            if (server.keyPreview !== `${K.slice(0, 6)}...${K.slice(-4)}`) {
                console.error(`the Galaxy key saved in the account for ${U} is not GALAXY_API_KEY (their previews differ). Nothing was run.`);
                process.exit(3);
            }
            console.log(`the turns use the account's saved key for ${U} (the CLI is given none)`);
        }
        if (REQUIRES || START_WHEN) {
            const want = REQUIRES || START_WHEN;
            for (; !(RESUME && requiresLive);) {
                const d = deploys();
                const live = d.runs?.find((x) => x.status === 'completed' && x.conclusion === 'success')?.headSha || null;
                spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'fetch', '--quiet', 'origin', 'main'], { encoding: 'utf8', timeout: 120_000 });
                const anc = live ? spawnSync('git', ['merge-base', '--is-ancestor', want, live], { encoding: 'utf8', timeout: 60_000 }) : null;
                if (live && anc.status === 0) {
                    requiresLive = live;
                    baseline ??= live;
                    console.log(`${new Date().toISOString()} production runs ${live.slice(0, 8)}, which contains ${want}`);
                    break;
                }
                const why = `production runs ${live ? live.slice(0, 8) : `(not read: ${d.error || 'no successful deploy'})`}, which ${anc?.status === 1 ? 'does not contain' : 'could not be compared with'} ${want}`;
                if (!START_WHEN) {
                    console.error(`${why}. Nothing was run.`);
                    process.exit(3);
                }
                if (existsSync(join(OUT, 'STOP'))) {
                    console.error(`${why}, and a STOP file ended the wait. Nothing was run.`);
                    process.exit(3);
                }
                console.log(`${new Date().toISOString()} ${why}: waiting`);
                await sleep(120_000);
            }
        }
        if (INBOX) {
            spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'fetch', '--quiet', 'origin', 'main'], { encoding: 'utf8', timeout: 120_000 });
            const r = spawnSync('git', ['rev-parse', '--verify', '--quiet', `origin/main:${INBOX}`], { encoding: 'utf8', timeout: 30_000 });
            const blob = r.status === 0 ? r.stdout.trim() : 'none';
            if (blob !== INBOX_SEEN) {
                console.error(`${INBOX} on origin/main is ${blob}, not ${INBOX_SEEN} as when the run was started, so it must be read first. Nothing was run.`);
                process.exit(3);
            }
            console.log(`${INBOX} on origin/main is unchanged (${blob})`);
        }
    }
    const startedAt = RESUME ? prior.startedAt : new Date().toISOString();
    let endedAt = null;
    const harnessNow = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 30_000 }).stdout?.trim() || null;
    const dirtyNow = Boolean(spawnSync('git', ['status', '--porcelain', '--', 'scripts'], { encoding: 'utf8', timeout: 30_000 }).stdout?.trim());
    const harness = RESUME ? prior.harness : harnessNow;
    const harnessDirty = RESUME ? prior.harnessDirty : dirtyNow;
    const resumes = [...(prior?.resumes || []), ...(RESUME ? [{ at: new Date().toISOString(), harness: harnessNow, harnessDirty: dirtyNow, stoppedBy: prior.stopReason || null, ...(RETRY_NOT_RUN.size ? { retriedNotRun: (prior.notRun || []).filter((n) => RETRY_NOT_RUN.has(n.key)) } : {}) }] : [])];
    const cliVersion = CHECK || LATE || MCP_ARM ? null : (spawnSync(process.execPath, [CLI, '--version'], { encoding: 'utf8', timeout: 60_000 }).stdout || '').trim() || null;
    const results = prior ? prior.results : [];
    const notRun = RESUME ? (prior.notRun || []).filter((n) => !RETRY_NOT_RUN.has(n.key)) : [];
    let spentUsd = 0;
    let stopReason = null;
    const save = () => {
        spentUsd = results.reduce((s, r) => s + (r.usd || 0), 0);
        const windows = new Map();
        for (const r of results) {
            const id = r.pair ? `pair ${r.pair.n}` : `${r.key} ${r.run}`;
            const end = Date.parse(r.deadline || '') || (r.t0 + r.timeLimitMin * 60_000);
            const w = windows.get(id) || { start: Infinity, end: 0, rows: [] };
            w.start = Math.min(w.start, r.t0);
            w.end = Math.max(w.end, end);
            w.rows.push(r);
            windows.set(id, w);
        }
        for (const w of windows.values()) {
            const spans = deploysDuring(w.start, w.end);
            const pending = w.rows.some((r) => !r.done);
            const counts = PAIRED && w.rows.length === 2 && spans.length === 0 && w.rows.every((r) => r.pathOk === true && !r.pairIncomplete && r.verdict !== 'NO ANSWER' && r.verdict !== 'SETUP FAILED') && new Set(w.rows.map((r) => r.production)).size === 1;
            for (const r of w.rows) {
                r.spansDeploy = spans;
                if (PAIRED)
                    r.pairCounts = pending && counts ? null : counts;
            }
        }
        for (const r of results)
            if (r.done) {
                r.verdictMain = mainVerdictOf(r);
                if (r.lateRead)
                    r.lateRead.verdictMain = mainVerdictOf(r, r.lateRead);
            }
        writeScrubbed(join(OUT, 'results.json'), JSON.stringify({ label, arm: ARM, ...(MCP_ARM ? { mcpArm, apartChecks: APART_CHECKS } : {}), engine: ENGINE, pairOrder: PAIRED ? PAIR_ORDER : null, galaxy: U, backend: CHECK || MCP_ARM ? null : BASE_URL, checkReadback: CHECK, model: modelSeen, production: baseline, requires: REQUIRES || START_WHEN ? { contains: REQUIRES || START_WHEN, live: requiresLive } : null, deploysSeen: [...deploysSeen.values()], harness, harnessDirty, cliVersion, score: SCORE, options: args, startedAt, endedAt, resumes, usdPerCredit: USD_PER_CREDIT, maxUsd: MAX_USD, reserveUsd: RESERVE_USD, quotaCap: QUOTA_CAP, spentUsd, stopReason, notRun, deployWaits, shipLockWaits,
            harnessFailures: results.filter((r) => r.verdict === 'NO ANSWER' || r.verdict === 'SETUP FAILED').map((r) => ({ key: r.key, engine: r.engine ?? null, pair: r.pair?.n ?? null, verdict: r.verdict, error: r.noAnswer || r.setupError || r.readError || null })),
            results }, null, 2));
    };
    const dueAt = (row, v) => Math.max(row.t0 + v.case.timeLimitMin * 60_000, v.case.healWaitMin ? (row.turnEndedAt ?? row.t0) + v.case.healWaitMin * 60_000 : 0);
    const byKey = new Map(variants(CASES).map((v) => [v.key, v]));
    if (LATE) {
        if (CUT_AT) {
            const file = join(OUT, `cut-at-limit-${startedAt.replace(/[:.]/g, '-')}.json`);
            const rows = [];
            const write = () => writeScrubbed(file, JSON.stringify({ of: LATE, label, arm: prior.arm ?? 'rbai', rule: 'each run read as of its time limit (rule 19), and again with only the Galaxy work created by the cut, the start of the reply in which its spend passed its limit (galaxy-cut.mjs); no verdict is changed', cuts: CUT_AT, harness, harnessDirty, startedAt, endedAt, rows }, null, 2));
            for (const row of results) {
                const v = byKey.get(row.key);
                const dueMs = Date.parse(row.deadline || '') || (v ? dueAt(row, v) : NaN);
                const cut = CUT_AT[`${row.key}@${Number.isFinite(dueMs) ? new Date(dueMs).toISOString() : ''}`];
                if (!v || !cut)
                    continue;
                const atLimit = await readCase(row, v, { tokensPerCredit, asOf: dueMs }).catch((e) => ({ error: e.message }));
                const cutRead = await readCase(row, v, { tokensPerCredit, asOf: dueMs, cutBy: Date.parse(cut) }).catch((e) => ({ error: e.message }));
                for (const x of [atLimit, cutRead])
                    if (x.checks)
                        x.verdictMain = mainVerdictOf(row, x);
                rows.push({ key: row.key, deadlineAt: new Date(dueMs).toISOString(), cutAt: cut, original: { verdict: row.verdict ?? null, failed: row.failed || [] }, atLimit, createdByCut: cutRead });
                console.log(`  ${row.key.padEnd(30)} as of its time limit ${atLimit.verdictMain ?? atLimit.verdict ?? atLimit.error}; with only the work created by ${cut} ${cutRead.verdictMain ?? cutRead.verdict ?? cutRead.error}${cutRead.failed?.length ? ` (${cutRead.failed.join(',')})` : ''}`);
                write();
            }
            endedAt = new Date().toISOString();
            write();
            return;
        }
        if (STARTED) {
            const file = join(OUT, `started-in-time-${REREAD ? 'fixed-' : ''}${startedAt.replace(/[:.]/g, '-')}.json`);
            const onlyKeys = flag('only') ? new Set(flag('only').split(',').map((s) => s.trim()).filter(Boolean)) : null;
            const earlier = readdirSync(OUT).filter((f) => /^started-in-time-.*\.json$/.test(f)).sort().flatMap((f) => { try {
                return JSON.parse(readFileSync(join(OUT, f), 'utf8')).rows || [];
            }
            catch {
                return [];
            } });
            const carried = REREAD ? new Map() : new Map(earlier.filter((r) => r.startedInTime && !r.startedInTime.error).map((r) => [r.key, r]));
            const rows = [...carried.values()];
            const write = () => writeScrubbed(file, JSON.stringify({ of: LATE, label, arm: prior.arm ?? 'rbai', rule: 'only the Galaxy jobs, histories, items and invocations created by each run\'s time limit, judged as they stand now (galaxy-created-before.mjs); the verdict at the time limit is not changed', harness, harnessDirty, startedAt, endedAt, only: onlyKeys ? [...onlyKeys] : null, rows }, null, 2));
            console.log(`started-in-time read of ${LATE}, into ${file}`);
            for (const row of results) {
                if (onlyKeys && !onlyKeys.has(row.key))
                    continue;
                if (carried.has(row.key))
                    continue;
                const v = byKey.get(row.key);
                const deadline = { verdict: row.verdict ?? null, verdictMain: row.verdictMain ?? (row.checks ? mainVerdictOf(row) : null), failed: row.failed || [] };
                if (!v || row.setupError || row.noAnswer) {
                    rows.push({ key: row.key, deadline, startedInTime: null, notRead: row.setupError ? `its setup failed: ${row.setupError}` : row.noAnswer ? `its deadline read got no answer: ${row.noAnswer}` : 'this harness has no case of that key' });
                    write();
                    continue;
                }
                for (let w = 0; freemem() < 150 * 2 ** 20; w++) {
                    if (w % 10 === 0)
                        console.log(`  free memory ${Math.round(freemem() / 2 ** 20)} MB, under 150 MB: ${row.key} waits`);
                    await sleep(30_000);
                }
                const dueMs = Date.parse(row.deadline || '') || dueAt(row, v);
                const s = await readCase(row, v, { tokensPerCredit, createdBy: dueMs }).catch((e) => ({ readAt: new Date().toISOString(), error: e.message }));
                if (s.checks)
                    s.verdictMain = mainVerdictOf(row, s);
                rows.push({ key: row.key, deadlineAt: new Date(dueMs).toISOString(), deadline, startedInTime: s });
                console.log(`  ${row.key.padEnd(30)} at the time limit ${String(deadline.verdictMain ?? deadline.verdict).padEnd(5)} started in time ${s.verdictMain ?? s.verdict ?? `not read: ${s.error}`}${s.failed?.length ? ` (${s.failed.join(',')})` : ''}${s.unsettledJobs?.length ? `, ${s.unsettledJobs.length} job(s) still unfinished` : ''}`);
                write();
            }
            endedAt = new Date().toISOString();
            write();
            console.log(`started in time: ${rows.filter((r) => (r.startedInTime?.verdictMain ?? r.startedInTime?.verdict) === 'PASS').length} of ${rows.length} PASS, ${rows.filter((r) => (r.deadline.verdictMain ?? r.deadline.verdict) === 'PASS').length} at their time limits`);
            return;
        }
        const RESCORE = args.includes('--rescore');
        const DEADLINE_ONLY = RESCORE && args.includes('--deadline-only');
        const onlyKeys = flag('only') ? new Set(flag('only').split(',').map((s) => s.trim()).filter(Boolean)) : null;
        const file = join(OUT, `${RESCORE ? 'rescore' : 'late-read'}-${startedAt.replace(/[:.]/g, '-')}.json`);
        const rows = [];
        const write = () => writeScrubbed(file, JSON.stringify({ of: LATE, label, engine: prior.engine, production: prior.production, harness, harnessDirty, startedAt, endedAt, rescore: RESCORE, deadlineOnly: DEADLINE_ONLY, only: onlyKeys ? [...onlyKeys] : null, rows }, null, 2));
        console.log(`${RESCORE ? 'rescore' : 'late read'} of the ${onlyKeys ? `${results.filter((r) => onlyKeys.has(r.key)).length} chosen` : results.length} runs of ${LATE}, into ${file}; results.json is not changed`);
        for (const row of results) {
            if (onlyKeys && !onlyKeys.has(row.key))
                continue;
            const v = byKey.get(row.key);
            const deadline = { verdict: row.verdict ?? null, failed: row.failed || [], checks: row.checks || null, readAt: row.scoredAt || null };
            const unknownTable = args.includes('--reread-unknown-tables') && /neither Galaxy's record nor a counting tool's documented layout names as read counts/.test(String(row.noAnswer || ''));
            if (!v || row.setupError || (row.noAnswer && !unknownTable)) {
                rows.push({ key: row.key, engine: row.engine ?? null, deadline, late: null, notRead: row.setupError ? `its setup failed: ${row.setupError}` : row.noAnswer ? `its deadline read got no answer, and such a read is not made again: ${row.noAnswer}` : 'this harness has no case of that key' });
                write();
                continue;
            }
            const late = DEADLINE_ONLY ? null : await readCase(row, v, { tokensPerCredit }).catch((e) => ({ readAt: new Date().toISOString(), error: e.message }));
            const dueMs = Date.parse(row.deadline || '') || dueAt(row, v);
            const atDeadline = RESCORE ? await readCase(row, v, { tokensPerCredit, asOf: dueMs }).catch((e) => ({ readAt: new Date().toISOString(), error: e.message })) : null;
            rows.push({ key: row.key, engine: row.engine ?? null, sessionId: row.sessionId || null, deadline, ...(RESCORE ? { atDeadline } : {}), late });
            console.log(`  ${row.key.padEnd(30)} ${String(row.engine ?? '').padEnd(4)} verdict ${String(deadline.verdict).padEnd(5)}${RESCORE ? ` rescored at the deadline ${atDeadline.verdict ?? `not read: ${atDeadline.error}`}${atDeadline.failed?.length ? ` (${atDeadline.failed.join(',')})` : ''},` : ''} now ${!late ? '(not read: --deadline-only)' : late.verdict ?? `not read: ${late.error}`}${late?.failed?.length ? ` (${late.failed.join(',')})` : ''}`);
            write();
        }
        endedAt = new Date().toISOString();
        write();
        console.log(`late read: ${rows.filter((r) => r.late?.verdict === 'PASS').length} of ${rows.length} PASS now, ${rows.filter((r) => r.deadline.verdict === 'PASS').length} at their deadlines`);
        return;
    }
    {
        const chosen = READS_ONLY ? [] : chosenVariants().filter((v) => !RESUME || (!results.some((r) => r.key === v.key) && !notRun.some((n) => n.key === v.key)));
        if (READS_ONLY) {
            stopReason = READS_ONLY_WHY;
            for (const v of variants(CASES))
                if (!results.some((r) => r.key === v.key) && !notRun.some((n) => n.key === v.key))
                    notRun.push({ key: v.key, why: `not run in this folder: ${READS_ONLY_WHY}`, at: new Date().toISOString() });
        }
        console.log('='.repeat(78));
        console.log(`rbai Galaxy benchmark  label=${label}  arm=${ARM}  engine=${ENGINE}  score=${SCORE}  backend=${CHECK ? '(none: read-back check)' : MCP_ARM ? `(none: ${ARM} and the model endpoint)` : BASE_URL}`);
        console.log(`galaxy=${U}  account read  quota=${me.quota_percent}%  model=${modelSeen ? modelSeen.model : '(no model)'}`);
        console.log(`runs: ${chosen.map((v) => v.key).join(', ')}`);
        console.log('='.repeat(78));
        const setupsDone = new Set();
        const reads = [];
        const gb = (b) => `${(b / 1e9).toFixed(2)} GB`;
        const quotaRow = async () => {
            const me2 = await gx.get('/users/current');
            const store = me2?.preferred_object_store_id || null;
            const source = store ? ((await gx.get(`/object_stores/${encodeURIComponent(store)}`))?.quota?.source ?? null) : null;
            const rows = await gx.get('/users/current/usage');
            const row = (Array.isArray(rows) ? rows : []).find((r) => (r?.quota_source_label ?? null) === source);
            if (!row)
                throw new Error(`GET /api/users/current/usage has no row for the quota source ${source ?? '(default)'}`);
            return { store, source, used: Number(row.total_disk_usage), quota: Number(row.quota_bytes) };
        };
        const quotaCheck = async (v) => {
            const need = await inputBytesOf(v);
            const inputs = (PAIRED ? 2 : 1) * need.bytes;
            let q = null;
            let why = null;
            for (let i = 0; i < 2 && !q; i++) {
                q = await quotaRow().catch((e) => { why = e.message; return null; });
                if (!q)
                    await sleep(30_000);
            }
            if (!q)
                return { stop: `the account's Galaxy usage could not be read (${why}), so the quota guard could not be kept` };
            const { used, quota } = q;
            const where = q.store ? `on ${q.store} (quota source ${q.source ?? 'default'})` : 'on its default storage';
            const numbers = { used, quota: quota > 0 ? quota : null, store: q.store, quotaSource: q.source, inputs, inputUrls: need.urls, unknownSizes: need.unknown, cap: QUOTA_CAP, at: new Date().toISOString() };
            if (!(quota > 0))
                return { numbers };
            if (used + inputs > QUOTA_CAP * quota)
                return { skip: `the account's Galaxy usage ${where} (${gb(used)} of ${gb(quota)}) plus its inputs (${gb(inputs)} for both halves) would pass ${Math.round(QUOTA_CAP * 100)}% of the quota`, numbers };
            return { numbers };
        };
        const boundUsd = (v) => (PAIRED ? 2 : 1) * v.case.spendStopCredits * USD_PER_CREDIT * (NO_SPEND_STOP ? RERUN_RESERVE : 1);
        let overdue = Promise.resolve();
        const readAtDeadline = (row, v) => {
            const at = dueAt(row, v);
            row.deadline = new Date(at).toISOString();
            const read = () => finishCase(row, v, { wait: false, tokensPerCredit, label });
            reads.push(sleep(Math.max(0, at - now()))
                .then(() => (now() - at > REBUILD_AFTER_MS ? (overdue = overdue.then(read, read)) : read()))
                .catch((e) => { Object.assign(row, { verdict: e instanceof GalaxyNoAnswer ? 'NO ANSWER' : 'FAIL', failed: ['read_back'], readError: e.message, ...(e instanceof GalaxyNoAnswer ? { noAnswer: e.message } : {}), scoredAt: new Date().toISOString(), done: true }); console.log(`  the deadline read of ${row.key} failed: ${e.message}`); })
                .then(save));
        };
        const runHalf = async (v, engine, pair, quota = quotaNow) => {
            let production = null;
            if (!CHECK) {
                const gate = await beforeTurn();
                if (gate.stop) {
                    if (PG.isGated(v))
                        PG.mark('notrun', v.key, { why: gate.stop });
                    return { stop: gate.stop };
                }
                production = gate.production;
                if (PAIRED) {
                    const failed = await api('POST', '/agent/galaxy-engine-option', { on: engine === 'on' }).then(() => null, (e) => e.message);
                    if (failed)
                        return { stop: `the engine switch could not be set ${engine}: ${failed}` };
                }
            }
            if (PG.isGated(v))
                PG.mark('started', v.key, { production });
            const row = await startCase(v, { tokensPerCredit, label: PAIRED ? `${label} engine ${engine}` : label, engine, pair });
            if (!CHECK)
                row.production = production;
            if (quota)
                row.quotaBeforePair = quota;
            results.push(row);
            save();
            if (PG.isGated(v))
                PG.mark('turns', v.key, { run: row.run, t0: row.t0, turnEndedAt: row.turnEndedAt ?? null, historyId: row.ctx?.history?.id ?? null, setupError: row.setupError ?? null, followUpSkipped: row.followUpSkipped ?? null });
            if (!row.done && (SCORE === 'each' || CHECK)) {
                await finishCase(row, v, { wait: true, tokensPerCredit, label });
                save();
            }
            if (!row.done && SCORE === 'deadline')
                readAtDeadline(row, v);
            return { row };
        };
        let pairs = RESUME ? Math.max(0, ...results.map((r) => r.pair?.n || 0)) : 0;
        if (READS_ONLY && !CHECK) {
            const gate = await beforeTurn();
            console.log(gate.stop ? `  the deploys were read; a turn would not start now: ${gate.stop.split('\n')[0]}` : `  the deploys were read; production runs ${gate.production?.slice(0, 8) || '(not read)'}`);
            save();
        }
        if (RESUME)
            for (const row of results.filter((r) => !r.done)) {
                const v = byKey.get(row.key);
                if (v)
                    readAtDeadline(row, v);
            }
        let quotaNow = null;
        const running = new Set();
        const runningUsd = new Map();
        let poolStop = null;
        if ((ORDER === 'longest-first' || ORDER_FROM) && !CHECK && !RESUME) {
            writeFileSync(join(OUT, 'order.json'), JSON.stringify({
                rule: ORDER_FROM ? `the order of ${ORDER_FROM}, skipping what ${SKIP_SENT_IN.join(' and ') || 'no other folder'} sent` : 'the longest time limit first, and the order of cases.mjs where limits tie', writtenAt: new Date().toISOString(),
                queueRule: QUEUE_SINCE ? { since: new Date(QUEUE_SINCE).toISOString(), waitMaxMin: QUEUE_WAIT_MAX_MIN } : null,
                sendIfEndsBy: SEND_ENDS_BY ? new Date(SEND_ENDS_BY).toISOString() : null, startMarginMin: START_MARGIN_MS / 60_000, minFreeMb: MIN_FREE_MB || null, concurrency: CONCURRENCY,
                order: chosen.map((v, n) => ({ n: n + 1, key: v.key, tier: v.case.tier, timeLimitMin: v.case.timeLimitMin, ...(v.case.healWaitMin ? { healWaitMin: v.case.healWaitMin } : {}) })),
            }, null, 2));
        }
        const fits = (v) => !SEND_ENDS_BY || now() + START_MARGIN_MS + (v.case.timeLimitMin + (v.case.healWaitMin || 0)) * 60_000 <= SEND_ENDS_BY;
        const sentIn = (v) => SKIP_SENT_IN.find((dir) => existsSync(join(dir, `${v.key.replace(':', '-')}.prompt.txt`))
            || (existsSync(join(dir, 'results.json')) && (JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8')).results || []).some((r) => r.key === v.key)));
        const skipped = [];
        const queuedNow = async () => {
            try {
                const jobs = await gx.get('/jobs?state=queued&limit=1000');
                const mine = (Array.isArray(jobs) ? jobs : []).filter((j) => galaxyTime(j.create_time) >= QUEUE_SINCE);
                const waitedMin = (j) => (now() - galaxyTime(j.update_time || j.create_time)) / 60_000;
                return { queued: mine.length, over: mine.filter((j) => waitedMin(j) > QUEUE_WAIT_MAX_MIN).length, oldestMin: mine.length ? Math.round(Math.max(...mine.map(waitedMin))) : 0 };
            }
            catch (e) {
                return { error: e.message };
            }
        };
        const sessionsNow = () => {
            if (!ORBIT_ARM)
                return running.size;
            const r = process.platform === 'win32'
                ? spawnSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -match 'orbit.js' }).Count"], { encoding: 'utf8', timeout: 60_000, windowsHide: true })
                : spawnSync('pgrep', ['-fc', 'orbit.js'], { encoding: 'utf8', timeout: 30_000 });
            const n = Number(String(r.stdout || '').trim());
            return Number.isFinite(n) ? n : null;
        };
        let lastQueue = null;
        let sentCount = 0;
        let lastSendAt = 0;
        let lowSince = null;
        let okSince = null;
        let held = false;
        const sampleMemory = () => {
            const mb = Math.round(freemem() / 2 ** 20);
            const t = now();
            lowSince = LOW_HOLD_MB && mb < LOW_HOLD_MB ? (lowSince ?? t) : null;
            okSince = mb >= MIN_FREE_MB ? (okSince ?? t) : null;
            if (LOW_HOLD_MB && !held && lowSince !== null && t - lowSince >= LOW_HOLD_MS) {
                held = true;
                appendFileSync(join(OUT, 'sends-held.jsonl'), `${JSON.stringify({ at: new Date(t).toISOString(), held: true, why: `free memory under ${LOW_HOLD_MB} MB since ${new Date(lowSince).toISOString()}` })}\n`);
            }
            if (held && okSince !== null && t - okSince >= RECOVER_MS) {
                held = false;
                appendFileSync(join(OUT, 'sends-held.jsonl'), `${JSON.stringify({ at: new Date(t).toISOString(), held: false, why: `free memory at or above ${MIN_FREE_MB} MB since ${new Date(okSince).toISOString()}` })}\n`);
            }
            if (MEMORY_LOG)
                appendFileSync(join(OUT, 'memory.jsonl'), `${JSON.stringify({ at: new Date(t).toISOString(), freeMb: mb })}\n`);
        };
        if (!CHECK && (LOW_HOLD_MB || MEMORY_LOG)) {
            sampleMemory();
            setInterval(sampleMemory, 15_000).unref();
        }
        if (!CHECK && (START_AFTER.length || START_AT)) {
            const waitFrom = new Date().toISOString();
            console.log(`waiting to start until ${START_AFTER.length ? `${START_AFTER.join(' and ')} exist` : ''}${START_AFTER.length && START_AT ? ' or ' : ''}${START_AT ? `${new Date(START_AT).toISOString()} comes` : ''}`);
            let why = null;
            for (;;) {
                if (START_AFTER.length && START_AFTER.every((f) => existsSync(f))) {
                    why = `${START_AFTER.join(' and ')} ${START_AFTER.length > 1 ? 'were' : 'was'} written`;
                    break;
                }
                if (START_AT && now() >= START_AT) {
                    why = `${new Date(START_AT).toISOString()} came`;
                    break;
                }
                if (existsSync(join(OUT, 'STOP'))) {
                    why = 'a STOP file in the run folder';
                    poolStop = why;
                    break;
                }
                await sleep(30_000);
            }
            writeFileSync(join(OUT, 'start.json'), JSON.stringify({ waitFrom, startedAt: new Date().toISOString(), why, startAfter: START_AFTER, startAt: START_AT ? new Date(START_AT).toISOString() : null }, null, 2));
            console.log(`starting: ${why}`);
        }
        for (const [i, v] of chosen.entries()) {
            while (running.size >= CONCURRENCY)
                await Promise.race(running);
            if (poolStop)
                break;
            if (!CHECK && SKIP_SENT_IN.length) {
                const dir = sentIn(v);
                if (dir) {
                    skipped.push({ key: v.key, sentIn: basename(dir), at: new Date().toISOString() });
                    writeFileSync(join(OUT, 'skipped.json'), JSON.stringify(skipped, null, 2));
                    console.log(`\nskipped: ${v.key} was sent in ${basename(dir)}`);
                    continue;
                }
            }
            if (!CHECK && MIN_FREE_MB) {
                for (let waited = 0; fits(v) && freemem() < MIN_FREE_MB * 2 ** 20; waited++) {
                    if (waited % 10 === 0)
                        console.log(`  free memory ${Math.round(freemem() / 2 ** 20)} MB, under ${MIN_FREE_MB} MB: ${v.key} waits`);
                    await sleep(30_000);
                }
            }
            if (!CHECK && QUEUE_SINCE) {
                for (let waited = 0;; waited++) {
                    lastQueue = await queuedNow();
                    if (!lastQueue.error && lastQueue.over === 0)
                        break;
                    if (!fits(v))
                        break;
                    if (waited % 5 === 0)
                        console.log(`  ${lastQueue.error ? `the account's queue could not be read (${lastQueue.error})` : `${lastQueue.over} queued job(s) have waited over ${QUEUE_WAIT_MAX_MIN} min (the oldest ${lastQueue.oldestMin} min)`}: ${v.key} waits`);
                    await sleep(60_000);
                    if (MIN_FREE_MB)
                        while (fits(v) && freemem() < MIN_FREE_MB * 2 ** 20)
                            await sleep(30_000);
                }
            }
            if (!CHECK && !fits(v)) {
                const why = `its time limit would end after ${new Date(SEND_ENDS_BY).toISOString()}, so it is left for a later run`;
                notRun.push({ key: v.key, why, at: new Date().toISOString() });
                save();
                console.log(`\nnot sent: ${v.key}: ${why}`);
                continue;
            }
            if (!CHECK && SKIP_SENT_IN.length && sentIn(v)) {
                skipped.push({ key: v.key, sentIn: basename(sentIn(v)), at: new Date().toISOString() });
                writeFileSync(join(OUT, 'skipped.json'), JSON.stringify(skipped, null, 2));
                console.log(`\nskipped: ${v.key} was sent elsewhere while it waited`);
                continue;
            }
            if (CHECK && setupsDone.has(v.case.id))
                continue;
            setupsDone.add(v.case.id);
            if (!CHECK && PG.isGated(v)) {
                const g = await PG.waitForGo(v);
                if (g.cancel) {
                    notRun.push({ key: v.key, why: g.cancel, at: new Date().toISOString() });
                    PG.mark('notrun', v.key, { why: g.cancel });
                    save();
                    console.log(`\nnot run: ${v.key}: ${g.cancel}`);
                    continue;
                }
            }
            if (!CHECK) {
                for (const r of results.filter((x) => !x.done && x.sessionId)) {
                    const paths = r.paths;
                    await readCharge(r, tokensPerCredit);
                    if (!r.paths?.some(Boolean))
                        r.paths = paths;
                    checkPath(r);
                }
                save();
                const reserve = v.case.tier === 'complex' && chosen.slice(i + 1).some((x) => x.case.tier !== 'complex') ? RESERVE_USD : 0;
                let capOther = 0;
                let alsoOther = 0;
                const step = CAP_WITH.length || ALSO_CAP ? ONE_STEP_USD : 0;
                if (PROJECTION_CAP) {
                    for (let waited = 0;; waited++) {
                        const pr = projectionNow();
                        if ((pr.real < PROJECTION_CAP && pr.real + pr.projected < PROJECTION_CAP) || !fits(v))
                            break;
                        if (waited % 5 === 0)
                            console.log(`  the re-runs' real spend $${pr.real.toFixed(3)} and the ${pr.open} open run(s)' projection $${pr.projected.toFixed(3)} reach the cap of $${PROJECTION_CAP}: ${v.key} waits`);
                        await sleep(60_000);
                    }
                    if (!fits(v)) {
                        const pr = projectionNow();
                        const why = `its time limit would end after ${new Date(SEND_ENDS_BY).toISOString()} by the time the projection rule had room (real spend $${pr.real.toFixed(3)}, open runs' projection $${pr.projected.toFixed(3)}, cap $${PROJECTION_CAP})`;
                        notRun.push({ key: v.key, why, at: new Date().toISOString() });
                        save();
                        console.log(`\nnot sent: ${v.key}: ${why}`);
                        continue;
                    }
                    appendFileSync(join(OUT, 'projection.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), key: v.key, ...projectionNow(), cap: PROJECTION_CAP })}\n`);
                }
                if (CAP_WITH.length || ALSO_CAP) {
                    for (let waited = 0;; waited++) {
                        const own = spentUsd + [...runningUsd.values()].reduce((s, x) => s + x + step, 0);
                        const other = worstOf(CAP_WITH);
                        const also = ALSO_CAP ? worstOf(ALSO_WITH) : 0;
                        if ((own + other + boundUsd(v) + step <= MAX_USD && (!ALSO_CAP || own + also + boundUsd(v) + step <= ALSO_CAP) && (!LEDGER || LEDGER.total() + boundUsd(v) + step <= MAX_USD)) || !fits(v))
                            break;
                        if (!running.size && !openIn([...CAP_WITH, ...ALSO_WITH]))
                            break;
                        if (waited % 10 === 0)
                            console.log(`  $${own.toFixed(3)} here, $${other.toFixed(3)} at worst in ${CAP_WITH.length} other folder(s)${ALSO_CAP ? ` and $${also.toFixed(3)} in the ${ALSO_WITH.length} folder(s) of the second cap` : ''}, so ${v.key} ($${(boundUsd(v) + step).toFixed(3)}) waits under the cap of $${MAX_USD}${ALSO_CAP ? ` and the second cap of $${ALSO_CAP}` : ''}`);
                        await sleep(60_000);
                    }
                    if (!fits(v)) {
                        const why = `its time limit would end after ${new Date(SEND_ENDS_BY).toISOString()} by the time the cap had room`;
                        notRun.push({ key: v.key, why, at: new Date().toISOString() });
                        save();
                        console.log(`\nnot sent: ${v.key}: ${why}`);
                        continue;
                    }
                    capOther = worstOf(CAP_WITH);
                    alsoOther = ALSO_CAP ? worstOf(ALSO_WITH) : 0;
                }
                const runningBound = [...runningUsd.values()].reduce((s, x) => s + x + step, 0);
                const overAlso = (ALSO_CAP > 0 && spentUsd + runningBound + alsoOther + boundUsd(v) + step > ALSO_CAP) || Boolean(LEDGER && LEDGER.total() + boundUsd(v) + step > MAX_USD);
                if (spentUsd + runningBound + capOther + boundUsd(v) + step + reserve > MAX_USD || overAlso) {
                    const why = `$${spentUsd.toFixed(3)} spent${runningBound ? ` and $${runningBound.toFixed(3)} held for the ${runningUsd.size} case(s) still running` : ''}${overAlso ? ` and $${alsoOther.toFixed(3)} at worst in the ${ALSO_WITH.length} folder(s) of the second cap` : capOther ? ` and $${capOther.toFixed(3)} at worst in the other folders` : ''}, so its turns at their spend stops ($${(boundUsd(v) + step).toFixed(3)})${reserve ? ` and the reserve of $${reserve}` : ''} would pass the ${overAlso ? `second cap of $${ALSO_CAP}` : `cap of $${MAX_USD}`}`;
                    notRun.push({ key: v.key, why, at: new Date().toISOString() });
                    if (PG.isGated(v))
                        PG.mark('notrun', v.key, { why });
                    save();
                    console.log(`\nnot run: ${v.key}: ${why}`);
                    continue;
                }
            }
            if (!CHECK && QUOTA_CAP > 0) {
                const q = await quotaCheck(v);
                if (q.stop) {
                    stopReason = q.stop;
                    if (PG.isGated(v))
                        PG.mark('notrun', v.key, { why: q.stop });
                    save();
                    console.log(`\nno more turns: ${q.stop} (next was ${v.key})`);
                    break;
                }
                if (q.skip) {
                    notRun.push({ key: v.key, why: q.skip, quota: q.numbers, at: new Date().toISOString() });
                    if (PG.isGated(v))
                        PG.mark('notrun', v.key, { why: q.skip });
                    save();
                    console.log(`\nnot run: ${v.key}: ${q.skip}`);
                    continue;
                }
                quotaNow = q.numbers;
            }
            if (!CHECK && !MCP_ARM) {
                await waitForShipLock(v.key);
                await waitForDeploy(v.key);
            }
            if (!CHECK && (SEND_GAP_MS || LOW_HOLD_MB)) {
                while (fits(v) && ((SEND_GAP_MS && Math.max(lastSendAt, sharedLastSend()) && now() - Math.max(lastSendAt, sharedLastSend()) < SEND_GAP_MS) || held))
                    await sleep(5_000);
                if (!fits(v)) {
                    chosen.splice(i + 1, 0, v);
                    setupsDone.delete(v.case.id);
                    continue;
                }
            }
            const freeAtSend = freemem();
            if (!CHECK && MIN_FREE_MB && freeAtSend < MIN_FREE_MB * 2 ** 20) {
                console.log(`  free memory ${Math.round(freeAtSend / 2 ** 20)} MB at the send, under ${MIN_FREE_MB} MB: ${v.key} waits again`);
                chosen.splice(i + 1, 0, v);
                setupsDone.delete(v.case.id);
                await sleep(30_000);
                continue;
            }
            if (!CHECK && (QUEUE_SINCE || MIN_FREE_MB || SKIP_SENT_IN.length)) {
                appendFileSync(join(OUT, 'sends.jsonl'), `${JSON.stringify({ at: new Date().toISOString(), key: v.key, sessionsRunning: sessionsNow(), thisHarnessRunning: running.size, queuedJobs: lastQueue?.queued ?? null, queuedOverLimit: lastQueue?.over ?? null, oldestQueuedMin: lastQueue?.oldestMin ?? null, queueReadError: lastQueue?.error ?? null, freeMb: Math.round(freeAtSend / 2 ** 20) })}\n`);
            }
            sentCount += 1;
            lastSendAt = now();
            if (SEND_GAP_FILE)
                writeFileSync(SEND_GAP_FILE, new Date(lastSendAt).toISOString());
            if (CONCURRENCY > 1) {
                const p = runHalf(v, ENGINE, null)
                    .then((out) => { if (out.stop)
                    poolStop ??= out.stop; }, (e) => { poolStop ??= `the harness failed on ${v.key}: ${e.message}`; })
                    .finally(() => { running.delete(p); runningUsd.delete(v.key); });
                running.add(p);
                runningUsd.set(v.key, boundUsd(v));
                continue;
            }
            const halves = !PAIRED ? [ENGINE] : PAIR_ORDER === 'off-first' || pairs % 2 === 0 ? ['off', 'on'] : ['on', 'off'];
            pairs += 1;
            let first = null;
            let stop = null;
            for (const [h, engine] of halves.entries()) {
                const out = await runHalf(v, engine, PAIRED ? { n: pairs, half: h === 0 ? 'first' : 'second', order: halves.join('-') } : null);
                if (out.stop) {
                    stop = out.stop;
                    break;
                }
                if (h === 0)
                    first = out.row;
            }
            if (stop) {
                if (PAIRED && first)
                    first.pairIncomplete = stop;
                stopReason = stop;
                save();
                console.log(`\nno more turns: ${stop} (next was ${v.key})`);
                break;
            }
        }
        if (DONE_FILE && !CHECK) {
            writeFileSync(DONE_FILE, JSON.stringify({ at: new Date().toISOString(), label, out: OUT, sent: sentCount, stillRunning: running.size, why: poolStop || stopReason || 'every case of the order was sent, skipped or listed as not run' }, null, 2));
            console.log(`\nsends done (${sentCount} sent, ${running.size} still running): ${DONE_FILE} written`);
        }
        await Promise.all(running);
        if (poolStop) {
            stopReason ??= poolStop;
            save();
            console.log(`\nno more turns: ${poolStop}`);
        }
        if (!CHECK && !READS_ONLY && (PAIRED || (SET_ENGINE && !KEEP_SWITCH))) {
            const failed = await api('POST', '/agent/galaxy-engine-option', { on: false }).then(() => null, (e) => e.message);
            console.log(failed ? `\n*** the engine switch could not be turned off: ${failed}; it lapses 24 hours after it was last set ***` : '\nthe engine switch is off again');
        }
        await Promise.all(reads);
        for (const row of results.filter((r) => !r.done)) {
            await finishCase(row, byKey.get(row.key), { wait: true, tokensPerCredit, label });
            save();
        }
        endedAt = new Date().toISOString();
        save();
    }
    console.log(`\n${'='.repeat(78)}`);
    if (!CHECK) {
        console.log(`label=${label}  pass=${results.filter((r) => r.verdict === 'PASS').length}/${results.length}  spent $${spentUsd.toFixed(3)}${stopReason ? `  turns stopped: ${stopReason}` : ''}`);
        for (const r of results)
            console.log(`  ${String(r.verdict).padEnd(5)} ${r.key.padEnd(30)} ${PAIRED ? `${String(r.engine).padEnd(4)}${r.pathOk === false ? ' (path differs)' : ''} ` : ''}${r.credits != null ? `${r.credits.toFixed(1)} cr` : ''}  ${r.failed?.length ? r.failed.join(',') : ''}  ${r.sessionId || ''}  ${r.production ? `production ${r.production.slice(0, 8)}` : ''}`);
        for (const n of notRun)
            console.log(`  not run ${n.key}: ${n.why}`);
    }
    else {
        console.log(`read-back check: ${results.filter((r) => r.verdict === 'read-back ran').length}/${results.length} ran; parameter names not declared: ${results.flatMap((r) => (r.paramNames || []).filter((p) => !p.declared).map((p) => `${r.id}:${p.param}`)).join(', ') || 'none'}`);
    }
    if (PUSH_WHEN_DONE && !CHECK && !LATE) {
        const tables = [];
        for (const [script, arg] of [['bench/mcp-tokens.mjs', join(OUT, 'results.json')], ['bench/final-results.mjs', OUT]]) {
            const r = spawnSync(process.execPath, [script, arg], { encoding: 'utf8', timeout: 900_000, windowsHide: true });
            tables.push(`## ${script} (exit ${r.status})\n\n${r.stdout || ''}${r.stderr ? `\n${r.stderr}` : ''}`);
        }
        writeScrubbed(join(OUT, 'final-tables.md'), tables.join('\n\n'));
        const pushed = await pushRun({ paths: [OUT], message: `data(galaxy-bench): ${label}, ${results.length} run(s) read at their time limits, pushed by its harness when it ended [skip ci]`, secrets: secretValues });
        console.log(pushed.ok ? `pushed ${pushed.commit} to ${pushed.branch}` : `not pushed: ${pushed.why}`);
    }
    console.log(`report: ${OUT}`);
})();
