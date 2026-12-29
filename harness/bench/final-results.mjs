#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const SAME_NAME = ['msa-linsi', 'phylo', 'fastqc-params', 'seq-convert', 'variant-call', 'deseq2-pasilla', 'data-unavailable', 'collection-input', 'workflow-author', 'gc-compute', 'copy-history'];
const FIXES = [
    { commit: 'b737bbec', what: 'rule 22: Zenodo link forms as one source, genes_with_reads per count column', cases: ['phylo', 'heal-after-turn', 'rnaseq-pasilla-fastq', 'chipseq-tal1', 'assembly-mrsa', 'rnaseq-mouse-fastq', 'cutrun-gata1'] },
    { commit: '9b539d7c', what: 'the CUT&RUN reference read whole', cases: ['cutrun-gata1'] },
    { commit: 'd9425ac4', what: 'no score reads part of a file, every output read, stop_gained in any case', cases: ['msa-linsi', 'phylo', 'seq-convert', 'deseq2-pasilla', 'variant-filter', 'large-upload', 'copy-history', 'heal-after-turn', 'workflow-import', 'rnaseq-pasilla-fastq', 'variants-staph', 'chipseq-tal1', 'metagenome-beer', 'assembly-mrsa', 'md-lysozyme', 'rnaseq-mouse-fastq', 'cutrun-gata1', 'long-job-wakes'] },
    { commit: '5493178e', what: 'genes_with_reads reads only the columns Galaxy names as read counts', cases: ['rnaseq-mouse-fastq'] },
    { commit: 'd218a4cc', what: 'STAR reads_per_gene and htseq-count counts read by their documented layouts', cases: ['rnaseq-mouse-fastq'] },
    { commit: 'e97bad3b', what: 'every history of the prompt name judged, the others kept as strays', cases: SAME_NAME },
    { commit: '6627ba13', what: 'an upload\'s source proven by its bytes when Galaxy recorded no URL', cases: ['phylo', 'heal-after-turn', 'rnaseq-pasilla-fastq', 'chipseq-tal1', 'assembly-mrsa', 'rnaseq-mouse-fastq', 'cutrun-gata1', 'variants-stricter', 'counts-add-samples', 'mrsa-chain', 'rnaseq-to-pathways'], unchangedFor: (y) => contentProof.read.has(y.historyId) && !contentProof.listed.has(y.historyId) },
];
const contentProof = (() => {
    const file = new URL('./source-hashes.json', import.meta.url);
    if (!existsSync(file))
        return { read: new Set(), listed: new Set() };
    const sh = JSON.parse(readFileSync(file, 'utf8'));
    const read = new Set((sh.from || []).filter((f) => existsSync(f)).flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')).results || []).map((y) => y.historyId).filter(Boolean)));
    const listed = new Set([...(sh.withoutUrl?.sameBytesAsASource || []), ...(sh.withoutUrl?.noHashButASourceSize || [])].map((x) => x.history));
    return { read, listed };
})();
const fixesOf = (caseId, y) => FIXES.filter((f) => f.cases.includes(caseId) && !(f.unchangedFor && f.unchangedFor(y)));
const known = new Map();
const holds = (commit, sha) => {
    const key = `${commit} ${sha}`;
    if (!known.has(key)) {
        try {
            execFileSync('git', ['merge-base', '--is-ancestor', commit, String(sha)], { stdio: 'ignore' });
            known.set(key, true);
        }
        catch {
            known.set(key, false);
        }
    }
    return known.get(key);
};
const holdsAll = (fixes, sha) => Boolean(sha) && fixes.every((f) => holds(f.commit, sha));
function readHarness(res, y) {
    const at = Date.parse(y.scoredAt || '');
    let h = { harness: res.harness, at: Date.parse(res.startedAt || '') || 0, dirty: res.harnessDirty ?? null };
    for (const s of res.resumes || []) {
        const t = Date.parse(s.at || '');
        if (Number.isFinite(at) && t <= at && t >= h.at)
            h = { harness: s.harness, at: t, dirty: s.harnessDirty ?? null };
    }
    return h;
}
const args = process.argv.slice(2);
const onlyEngine = args.find((a) => a.startsWith('--engine='))?.slice(9) ?? null;
const folders = args.filter((a) => !a.startsWith('--'));
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const brief = (o) => (o ? { verdict: o.verdict ?? null, failed: o.failed || [], error: o.error ?? null, readAt: o.readAt ?? null, notReadWhole: o.detail?.notReadWhole ?? null } : null);
const all = [];
for (const dir of folders) {
    const res = read(join(dir, 'results.json'));
    const tokens = existsSync(join(dir, 'tokens.json')) ? read(join(dir, 'tokens.json')) : null;
    const rescores = readdirSync(dir).filter((n) => /^rescore-.*\.json$/.test(n)).map((n) => ({ name: n, ...read(join(dir, n)) })).sort((a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt));
    const leftOut = existsSync(join(dir, 'left-out.json')) ? read(join(dir, 'left-out.json')).leftOut || [] : [];
    const rows = [];
    for (const y0 of res.results) {
        if (onlyEngine && y0.engine !== onlyEngine)
            continue;
        const same = (x) => x.key === y0.key && (x.engine ?? null) === (y0.engine ?? null);
        const par = y0.done ? null : rescores.filter((f) => f.deadlineOnly === true && f.harnessDirty !== true && f.rows.some((x) => same(x) && x.atDeadline && !x.atDeadline.error)).at(-1) || null;
        const y = par ? { ...y0, ...par.rows.find(same).atDeadline, done: true, scoredAt: par.rows.find(same).atDeadline.readAt, parallelRead: { file: par.name, harness: par.harness } } : y0;
        const caseId = y.id ?? String(y.key).split(':')[0];
        const fixes = fixesOf(caseId, y);
        const changed = fixes.length > 0;
        const own = y.parallelRead ? { harness: y.parallelRead.harness, at: Date.parse(y.scoredAt || '') || 0, dirty: false } : readHarness(res, y);
        const ownHolds = changed && own.dirty !== true && holdsAll(fixes, own.harness);
        const rs = changed && !ownHolds ? (rescores.filter((f) => f.rows.some(same) && f.harnessDirty !== true && holdsAll(fixes, f.harness)).at(-1) || null) : null;
        const rr = rs ? rs.rows.find(same) : null;
        const pending = changed && !ownHolds && !rr;
        const tk = tokens?.rows.find((x) => same(x) && x.sessionId === y.sessionId) || null;
        const harnessFailure = y.verdict === 'NO ANSWER' || y.verdict === 'SETUP FAILED';
        const engineMarker = y.pathOk ?? null;
        const out = leftOut.find((o) => o.key === y.key && (o.engine ?? null) === (y.engine ?? null)) || leftOut.find((o) => o.key === y.key && o.engine === undefined) || null;
        const counts = !y.done ? 'not read' : out ? `no (left out: ${out.rule || 'see leftOut'})` : harnessFailure ? `no (${y.verdict.toLowerCase()})` : (y.engine === 'on' && engineMarker !== true) ? `no (engine marker ${engineMarker})` : (y.spansDeploy || []).length ? `no (deploy ${(y.spansDeploy || []).map((s) => s.slice(0, 8)).join(', ')})` : 'yes';
        const rescored = rr?.atDeadline && !rr.atDeadline.error;
        const fixed = pending ? null : ownHolds || !changed ? brief(y) : rescored ? brief(rr.atDeadline) : null;
        const now = rr?.late && !rr.late.error ? brief(rr.late) : (y.lateRead ? brief(y.lateRead) : null);
        const strayHistories = ownHolds ? (y.strayHistories ?? null) : rescored ? (rr.atDeadline.strayHistories ?? null) : null;
        const usd = (s) => (s ? Number(s.usd.toFixed(6)) : null);
        rows.push({
            folder: dir, key: y.key, tier: y.tier, class: y.class ?? null, wording: y.wording ?? null, engine: y.engine ?? null, pair: y.pair?.n ?? null, sessionId: y.sessionId ?? null, production: y.production ?? null,
            fixes: fixes.map((f) => f.commit), readHarness: own.harness, leftOut: out ? { why: out.why, rule: out.rule ?? null, rerunIn: out.rerunIn ?? null } : null,
            original: brief(y), fixed,
            fixedFrom: y.parallelRead ? `a parallel read as of its deadline (${y.parallelRead.file}, harness ${String(y.parallelRead.harness).slice(0, 8)})` : !changed ? 'its own read (scorer unchanged)' : ownHolds ? `its own read (harness ${String(own.harness).slice(0, 8)} holds every fix)` : rescored ? `${rs.name} (harness ${String(rs.harness).slice(0, 8)})` : rr ? `not rescored: ${rs.name} could not read it (${String(rr.atDeadline?.error || rr.notRead || '').slice(0, 160)})` : 'rescore pending',
            strayHistories,
            now, engineMarker, counts, deadline: y.deadline ?? null,
            cost: tk ? { byDeadline: { replies: tk.byDeadline.replies, steps: tk.byDeadline.steps, inputTokens: tk.byDeadline.inputTokens, cachedInputTokens: tk.byDeadline.cachedInputTokens, cacheWriteTokensDerived: tk.byDeadline.cacheWriteTokensDerived, ...(tk.byDeadline.cacheWriteTokens !== undefined ? { cacheWriteTokens: tk.byDeadline.cacheWriteTokens } : {}), outputTokens: tk.byDeadline.outputTokens, reasoningTokens: tk.byDeadline.reasoningTokens, usd: usd(tk.byDeadline) }, all: { replies: tk.all.replies, usd: usd(tk.all) }, afterDeadlineUsd: usd(tk.eventsAfterDeadline), turnUsd: usd(tk.turn), eventsByDeadlineUsd: usd(tk.eventsByDeadline), tokensReadAt: tokens.readAt } : null,
        });
    }
    writeFileSync(join(dir, 'final-results.json'), `${JSON.stringify({ of: join(dir, 'results.json'), label: res.label, engine: res.engine, builtAt: new Date().toISOString(), onlyEngine, rescores: rescores.map((f) => ({ file: f.name, harness: f.harness, startedAt: f.startedAt, endedAt: f.endedAt, runs: f.rows.length })), tokensReadAt: tokens?.readAt ?? null, rows }, null, 1)}\n`);
    all.push(...rows);
}
const f0 = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : '-');
const d4 = (n) => (Number.isFinite(n) ? `$${n.toFixed(4)}` : '-');
const v = (o) => (o ? `${o.verdict}${o.failed?.length ? ` (${o.failed.map((c) => `\`${c}\``).join(', ')})` : ''}` : '-');
console.log('| Run | Tier | Original verdict at the deadline | Rule 23 verdict at the deadline | Now | Stray histories | Engine marker | Counts | Replies by the deadline (steps) | Input (cached) | Output (reasoning) | List cost by the deadline | After the deadline |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const x of all) {
    const c = x.cost?.byDeadline;
    const stray = x.strayHistories === null ? '-' : x.strayHistories.length ? `${x.strayHistories.length} (${x.strayHistories.map((s) => `\`${s.id}\``).join(', ')})` : '0';
    console.log(`| ${x.key}${x.pair ? ` (pair ${x.pair}, ${x.engine})` : ''} | ${x.tier} | ${v(x.original)} | ${x.fixedFrom === 'its own read (scorer unchanged)' ? 'same (scorer unchanged)' : x.fixed ? v(x.fixed) : x.fixedFrom} | ${v(x.now)} | ${stray} | ${x.engineMarker} | ${x.counts} | ${c ? `${c.replies} (${c.steps})` : '-'} | ${c ? `${f0(c.inputTokens)} (${f0(c.cachedInputTokens)})` : '-'} | ${c ? `${f0(c.outputTokens)} (${f0(c.reasoningTokens)})` : '-'} | ${d4(c?.usd)} | ${x.cost ? d4(x.cost.afterDeadlineUsd) : '-'} |`);
}
{
    const tiers = [...new Set(all.map((x) => x.tier)), 'all'];
    const measured = all.some((x) => x.cost?.byDeadline.cacheWriteTokens !== undefined);
    console.log(`\n| Tier | Runs | Replies (model requests) | Input | Cached input | Cache writes (${measured ? 'measured where kept, else derived' : 'derived'}) | Output | Reasoning | List cost by the deadline | After the deadline |`);
    console.log('|---|---|---|---|---|---|---|---|---|---|');
    for (const t of tiers) {
        const ys = all.filter((x) => (t === 'all' || x.tier === t) && x.cost);
        const s = (f) => ys.reduce((a, x) => a + (x.cost.byDeadline[f] || 0), 0);
        const writes = ys.reduce((a, x) => a + (x.cost.byDeadline.cacheWriteTokens ?? x.cost.byDeadline.cacheWriteTokensDerived ?? 0), 0);
        console.log(`| ${t} | ${ys.length} | ${f0(s('replies'))} (${f0(s('steps'))}) | ${f0(s('inputTokens'))} | ${f0(s('cachedInputTokens'))} | ${f0(writes)} | ${f0(s('outputTokens'))} | ${f0(s('reasoningTokens'))} | ${d4(s('usd'))} | ${d4(ys.reduce((a, x) => a + (x.cost.afterDeadlineUsd || 0), 0))} |`);
    }
}
const tiers = [...new Set(all.map((x) => x.tier)), 'all'];
console.log('\n| Tier | Runs | Count | PASS at the deadline, original scorers | PASS at the deadline, rule 23 | PASS in a later read (runs read later) | List cost by the deadline | Per run | Per run that passed | Cost after the deadline |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const t of tiers) {
    const ys = all.filter((x) => t === 'all' || x.tier === t);
    const c = ys.filter((x) => x.counts === 'yes');
    const pass = c.filter((x) => x.fixed?.verdict === 'PASS').length;
    const cost = c.reduce((s, x) => s + (x.cost?.byDeadline.usd || 0), 0);
    const after = c.reduce((s, x) => s + (x.cost?.afterDeadlineUsd || 0), 0);
    const later = c.filter((x) => x.now);
    console.log(`| ${t} | ${ys.length} | ${c.length} | ${c.filter((x) => x.original?.verdict === 'PASS').length} | ${pass} | ${later.filter((x) => x.now.verdict === 'PASS').length} (${later.length}) | ${d4(cost)} | ${d4(cost / Math.max(1, c.length))} | ${pass ? d4(cost / pass) : '-'} | ${d4(after)} |`);
}
const strays = all.filter((x) => x.strayHistories?.length);
const judgedStrays = all.filter((x) => x.strayHistories !== null).length;
console.log(`\nStray histories: ${strays.length} of the ${judgedStrays} runs read under the same-name rule made more than one history of their prompt name${strays.length ? `: ${strays.map((x) => `${x.key}${x.pair ? ` (${x.engine})` : ''} ${x.strayHistories.length} (${x.strayHistories.map((s) => `${s.id}${s.datasets != null ? `, ${s.datasets} datasets` : ''}`).join('; ')})`).join(', ')}` : ''}.`);
const pending = all.filter((x) => x.fixedFrom === 'rescore pending');
if (pending.length)
    console.log(`Rescore pending: ${pending.map((x) => `${x.key}${x.pair ? ` (${x.engine})` : ''}`).join(', ')}.`);
