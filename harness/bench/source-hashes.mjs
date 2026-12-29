import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const key = process.env.GALAXY_API_KEY;
if (!key)
    throw new Error('GALAXY_API_KEY is not set');
const api = `${String(process.env.GALAXY_URL || 'https://usegalaxy.eu').replace(/\/+$/, '')}/api`;
const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith('--'));
const promptDirs = args.filter((a) => a.startsWith('--prompts=')).map((a) => a.slice(10));
const sourceKey = (u) => {
    const m = /^https?:\/\/zenodo\.org\/(?:api\/)?records?\/(\d+)\/files\/([^?#]+?)(?:\/content)?(?:[?#].*)?$/.exec(String(u || ''));
    return m ? `zenodo:${m[1]}/${decodeURIComponent(m[2])}` : String(u || '');
};
async function get(path) {
    for (let attempt = 1;; attempt += 1) {
        const r = await fetch(`${api}${path}`, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(120_000) }).catch((e) => ({ ok: false, status: 0, error: e }));
        if (r.ok)
            return r.json();
        if (r.status && r.status !== 429 && r.status < 500)
            throw new Error(`GET ${path} answered HTTP ${r.status}`);
        if (attempt >= 3)
            throw new Error(`GET ${path} got no answer after 3 tries (${r.status || r.error?.message})`);
        await new Promise((res) => setTimeout(res, 5_000 * attempt));
    }
}
const histories = new Map();
for (const f of files) {
    const res = JSON.parse(readFileSync(f, 'utf8'));
    for (const y of res.results || [])
        if (y.historyId && !histories.has(y.historyId))
            histories.set(y.historyId, { folder: dirname(f), key: y.key, engine: y.engine ?? null });
}
const byUrl = new Map();
const unrecorded = [];
let listed = 0;
const ids = [...histories.keys()];
async function worker() {
    for (;;) {
        const h = ids.shift();
        if (!h)
            return;
        const items = await get(`/histories/${h}/contents?v=dev&keys=id,name,state,file_size,extension,deleted,purged,history_content_type,sources,hashes&limit=5000`);
        listed += 1;
        for (const x of Array.isArray(items) ? items : []) {
            if (x.history_content_type !== 'dataset' || x.state !== 'ok' || x.purged)
                continue;
            const url = (Array.isArray(x.sources) ? x.sources.find((s) => s?.source_uri) : null)?.source_uri;
            const own = (Array.isArray(x.hashes) ? x.hashes : []).find((s) => /^sha-?256$/i.test(String(s?.hash_function || '')) && s?.hash_value);
            const sha256 = own ? String(own.hash_value).toLowerCase() : null;
            if (!url || !/^https?:\/\//.test(url)) {
                unrecorded.push({ dataset: x.id, history: h, run: histories.get(h).key, size: x.file_size, sha256 });
                continue;
            }
            if (!byUrl.has(url))
                byUrl.set(url, new Map());
            const variants = byUrl.get(url);
            const id = `${sha256}|${x.file_size}`;
            const v = variants.get(id) || { sha256, size: x.file_size, ext: x.extension, datasets: 0, example: { dataset: x.id, history: h, run: histories.get(h).key } };
            v.datasets += 1;
            variants.set(id, v);
        }
    }
}
await Promise.all(Array.from({ length: 6 }, worker));
const sources = [...byUrl.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([url, v]) => ({ url, key: sourceKey(url), variants: [...v.values()] }));
const covered = new Set(sources.map((s) => s.key));
const named = new Map();
for (const d of promptDirs) {
    for (const n of readdirSync(d).filter((x) => x.endsWith('.prompt.txt'))) {
        const text = readFileSync(join(d, n), 'utf8');
        for (const m of text.matchAll(/https?:\/\/[^\s'"<>()\]]+/g)) {
            const u = m[0].replace(/[.,;:]+$/, '');
            if (!named.has(u))
                named.set(u, new Set());
            named.get(u).add(`${d.split(/[\\/]/).pop()}/${n}`);
        }
    }
}
const notCovered = [...named.entries()].filter(([u]) => !covered.has(sourceKey(u)) && /zenodo\.org\/(?:api\/)?records?\/\d+\/files\/|raw\.githubusercontent\.com/.test(u)).map(([url, p]) => ({ url, key: sourceKey(url), prompts: [...p].sort() }));
const refShas = new Set(sources.flatMap((s) => s.variants.map((v) => v.sha256).filter(Boolean)));
const refSizes = new Set(sources.flatMap((s) => s.variants.map((v) => v.size)));
const urlOfSha = (sha) => sources.find((s) => s.variants.some((v) => v.sha256 === sha))?.url;
const withoutUrl = {
    note: 'The ok datasets of these histories that Galaxy recorded no URL for. sameBytesAsASource lists those whose SHA-256 equals a source\'s, which are the only datasets of these histories the content proof can give a URL; noHashButASourceSize lists those Galaxy kept no SHA-256 for that have a source\'s size.',
    datasets: unrecorded.length,
    sameBytesAsASource: unrecorded.filter((x) => x.sha256 && refShas.has(x.sha256)).map((x) => ({ ...x, url: urlOfSha(x.sha256) })),
    noHashButASourceSize: unrecorded.filter((x) => !x.sha256 && refSizes.has(x.size)),
};
const out = {
    measuredAt: new Date().toISOString(),
    by: 'bench/source-hashes.mjs (galaxy-bench-final-3)',
    galaxy: api.replace(/\/api$/, ''),
    method: 'Galaxy\'s own SHA-256 (hashes[]) of every ok dataset whose sources[].source_uri is an http URL, in the histories of the runs of the files below; one variant per distinct SHA-256 and size. sha256 null means Galaxy kept no SHA-256 for it.',
    from: files,
    histories: histories.size,
    historiesListed: listed,
    sources,
    promptUrlsNotCovered: notCovered,
    withoutUrl,
};
const target = join(dirname(fileURLToPath(import.meta.url)), 'source-hashes.json');
writeFileSync(target, `${JSON.stringify(out, null, 1)}\n`);
const unhashed = sources.flatMap((s) => s.variants.filter((v) => !v.sha256).map(() => s.url));
console.log(`${target}: ${sources.length} URLs from ${listed} of ${histories.size} histories, ${sources.reduce((a, s) => a + s.variants.length, 0)} variants, ${unhashed.length} without a SHA-256${unhashed.length ? ` (${[...new Set(unhashed)].join(', ')})` : ''}.`);
console.log(`Prompt URLs no dataset covers: ${notCovered.length}${notCovered.length ? `\n${notCovered.map((x) => `  ${x.url} (${x.prompts.length} prompts)`).join('\n')}` : ''}`);
console.log(`Several variants for one URL: ${sources.filter((s) => s.variants.length > 1).map((s) => `${s.key} ${s.variants.length}`).join(', ') || 'none'}`);
console.log(`Datasets with no recorded URL: ${withoutUrl.datasets}; with a source's bytes: ${withoutUrl.sameBytesAsASource.length}${withoutUrl.sameBytesAsASource.length ? ` (${withoutUrl.sameBytesAsASource.map((x) => `${x.run} ${x.dataset} = ${x.url}`).join('; ')})` : ''}; with no SHA-256 and a source's size: ${withoutUrl.noHashButASourceSize.length}`);
if (!existsSync(target))
    throw new Error('not written');
