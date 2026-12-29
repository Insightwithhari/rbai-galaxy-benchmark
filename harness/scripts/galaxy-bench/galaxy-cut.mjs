import { createHash } from 'node:crypto';
import { closeSync, existsSync, openSync, readFileSync, writeSync } from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const galaxyTime = (s) => Date.parse(/(?:[zZ]|[+-]\d\d:?\d\d)$/.test(String(s)) ? s : `${s}Z`);
export const isUploadTool = (toolId) => /^(upload1|__DATA_FETCH__)$/.test(String(toolId));
export const isGalaxyOperation = (toolId) => /^__/.test(String(toolId));
export const isUpload = (j) => isUploadTool(j.tool_id);
export const SETTLED = new Set(['ok', 'error', 'deleted', 'deleting', 'discarded', 'failed_metadata', 'empty', 'cancelled', 'paused', 'skipped']);
const CONNECT_CODES = new Set(['ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'UND_ERR_CONNECT_TIMEOUT']);
import { GalaxyNoAnswer, DatasetTooLarge, SourceUnproven } from './galaxy.mjs';
export { GalaxyNoAnswer, DatasetTooLarge, SourceUnproven };
export const READ_WHOLE_MAX = 32 * 2 ** 20;
const pathOf = (url) => String(url).split('?')[0].replace(/^https?:\/\/[^/]+/, '');
async function fetchAnswered(method, url, init) {
    for (let attempt = 0;; attempt++) {
        try {
            return await fetch(url, init());
        }
        catch (e) {
            const noAnswer = e?.name === 'TypeError' && e?.message === 'fetch failed';
            const connecting = CONNECT_CODES.has(e?.cause?.code);
            if (!noAnswer || attempt >= 2 || (method !== 'GET' && !connecting)) {
                throw new GalaxyNoAnswer(`Galaxy ${method} ${pathOf(url)} got no answer after ${attempt + 1} attempt(s): ${e?.message}${e?.cause?.code ? ` (${e.cause.code})` : ''}`);
            }
            await new Promise((r) => setTimeout(r, attempt ? 20_000 : 5_000));
        }
    }
}
async function bodyOf(method, url, r) {
    try {
        return await r.text();
    }
    catch (e) {
        throw new GalaxyNoAnswer(`Galaxy ${method} ${pathOf(url)}: the answer was cut off: ${e?.message}`);
    }
}
const ENDED = new Set([...SETTLED, 'failed']);
export function galaxyClient({ url, key, asOf = null, createdBy = null }) {
    const base = String(url).replace(/\/+$/, '');
    async function call(method, p, body, { timeoutMs = 120_000 } = {}) {
        const r = await fetchAnswered(method, `${base}/api${p}`, () => ({
            method,
            headers: { 'x-api-key': key, ...(body !== undefined ? { 'content-type': 'application/json' } : {}) },
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
            signal: AbortSignal.timeout(timeoutMs),
        }));
        const t = await bodyOf(method, `${base}/api${p}`, r);
        let data = null;
        try {
            data = JSON.parse(t);
        }
        catch {
            data = t || null;
        }
        if (!r.ok)
            throw new Error(`Galaxy ${method} ${p.split('?')[0]} answered HTTP ${r.status}: ${String(t).slice(0, 200)}`);
        return data;
    }
    const rawGet = (p, o) => call('GET', p, undefined, o);
    async function everyPage(p, size = 1000) {
        const sep = p.includes('?') ? '&' : '?';
        const out = [];
        let firstBefore = null;
        for (let offset = 0; offset < 1_000_000; offset += size) {
            const page = (await rawGet(`${p}${sep}limit=${size}&offset=${offset}`)) || [];
            const list = Array.isArray(page) ? page : [];
            if (list.length && list[0]?.id && list[0].id === firstBefore)
                return out;
            firstBefore = list[0]?.id ?? null;
            out.push(...list);
            if (list.length < size)
                return out;
        }
        return out;
    }
    const post = (p, body, o) => call('POST', p, body ?? {}, o);
    const existed = (t) => asOf === null || (Number.isFinite(galaxyTime(t)) && galaxyTime(t) <= (createdBy ?? asOf));
    const changedAfter = (t) => asOf !== null && Number.isFinite(galaxyTime(t)) && galaxyTime(t) > asOf;
    const times = new Map();
    async function timesOf(job) {
        if (times.has(job.id))
            return times.get(job.id);
        let start = null;
        let end = null;
        try {
            const metrics = (await rawGet(`/jobs/${job.id}/metrics`)) || [];
            const core = (name) => { const v = Number((Array.isArray(metrics) ? metrics : []).find((m) => m?.plugin === 'core' && m?.name === name)?.raw_value); return Number.isFinite(v) ? v * 1000 : null; };
            start = core('start_epoch');
            end = core('end_epoch');
        }
        catch (e) {
            if (e instanceof GalaxyNoAnswer)
                throw e;
        }
        if (end === null) {
            const u = galaxyTime(job.update_time);
            end = Number.isFinite(u) ? u : null;
        }
        const t = { start, end };
        times.set(job.id, t);
        return t;
    }
    async function stateAt(job) {
        if (asOf === null || !ENDED.has(job.state))
            return job.state;
        let j = job;
        if (!j.update_time)
            j = await rawGet(`/jobs/${job.id}`);
        const { start, end } = await timesOf(j);
        if (end !== null && end <= asOf)
            return job.state;
        return start !== null && start <= asOf ? 'running' : 'queued';
    }
    const unflag = (o, flags) => {
        if (asOf === null || !o || typeof o !== 'object' || !changedAfter(o.update_time))
            return o;
        const out = { ...o };
        for (const f of flags)
            if (out[f] === true) {
                out[f] = false;
                out[`${f}Now`] = true;
            }
        return out;
    };
    async function get(p, o) {
        if (asOf === null)
            return rawGet(p, o);
        const path = p.split('?')[0];
        if (path === '/invocations') {
            const list = (await rawGet(p, o)) || [];
            return (Array.isArray(list) ? list : []).filter((i) => existed(i.create_time)).map((i) => (['failed', 'cancelled', 'cancelling'].includes(i.state) && changedAfter(i.update_time) ? { ...i, state: 'scheduled', stateNow: i.state } : i));
        }
        if (/^\/datasets\/[0-9a-f]+$/.test(path)) {
            const keyed = /[?&]keys=/.test(p);
            const d = await rawGet(keyed ? p.replace(/([?&]keys=)([^&]*)/, (m, a, b) => `${a}${b},update_time,create_time`) : p, o);
            return unflag(d, ['deleted', 'purged']);
        }
        return rawGet(p, o);
    }
    const put = (p, body, o) => call('PUT', p, body ?? {}, o);
    const del = (p, body, o) => call('DELETE', p, body, o);
    async function historiesNamed(text, keys = 'id,name,tags,update_time,create_time,annotation,count,archived,deleted,purged') {
        const list = await everyPage(`/histories?q=name-contains&qv=${encodeURIComponent(text)}&keys=${keys}`);
        return asOf === null ? list : list.filter((x) => existed(x.create_time)).map((x) => unflag(x, ['deleted', 'purged', 'archived']));
    }
    async function historyNamed(name) {
        return (await historiesNamed(name)).find((x) => x.name === name) || null;
    }
    const historyById = async (id) => unflag(await get(`/histories/${id}?keys=id,name,tags,update_time,create_time,annotation,count,archived,deleted,purged`), ['deleted', 'purged', 'archived']);
    const newHistory = (name) => post('/histories', { name });
    const jobsOf = async (historyId) => {
        const all = await everyPage(`/jobs?history_id=${historyId}&order_by=create_time`);
        if (asOf === null)
            return all;
        const out = [];
        for (const j of all)
            if (existed(j.create_time)) {
                const s = await stateAt(j);
                out.push(s === j.state ? j : { ...j, state: s, stateNow: j.state });
            }
        return out;
    };
    const jobFull = async (id) => {
        const j = await get(`/jobs/${id}?full=true`);
        if (asOf === null || !j)
            return j;
        const s = await stateAt(j);
        return s === j.state ? j : { ...j, state: s, stateNow: j.state };
    };
    async function unfinishedJobCounts() {
        const jobs = (await get('/jobs?state=new&state=queued&state=running&limit=1000')) || [];
        const count = (s) => jobs.filter((j) => j.state === s).length;
        return { new: count('new'), queued: count('queued'), running: count('running'), total: jobs.length, atLeast: jobs.length >= 1000 };
    }
    async function jobTimes(job) {
        const metrics = (await get(`/jobs/${job.id}/metrics`)) || [];
        const core = (name) => { const v = Number((Array.isArray(metrics) ? metrics : []).find((m) => m?.plugin === 'core' && m?.name === name)?.raw_value); return Number.isFinite(v) ? v : null; };
        const created = galaxyTime(job.create_time);
        const start = core('start_epoch');
        const end = core('end_epoch');
        return {
            id: job.id, tool_id: job.tool_id, state: job.state,
            created: Number.isFinite(created) ? new Date(created).toISOString() : null,
            started: start !== null ? new Date(start * 1000).toISOString() : null,
            ended: end !== null ? new Date(end * 1000).toISOString() : null,
            waitS: start !== null && Number.isFinite(created) ? Math.round(start - created / 1000) : null,
            runtimeS: core('runtime_seconds'),
        };
    }
    async function itemsOf(historyId) {
        const list = (await everyPage(`/datasets?history_id=${historyId}&keys=id,hid,name,history_content_type,state,extension,genome_build,deleted,visible,collection_type,populated_state,element_count,copied_from_ldda_id,create_time,file_size${asOf === null ? '' : ',update_time,creating_job'}`)) || [];
        if (asOf === null)
            return list;
        const out = [];
        for (const x of list) {
            if (!existed(x.create_time))
                continue;
            let item = unflag(x, ['deleted']);
            if (x.creating_job && x.history_content_type !== 'dataset_collection') {
                const s = await stateAt({ id: x.creating_job, state: ENDED.has(x.state) ? 'ok' : x.state });
                if (s === 'running' || s === 'queued')
                    item = { ...item, state: s, stateNow: x.state };
            }
            out.push(item);
        }
        return out;
    }
    const datasetShow = (id) => get(`/datasets/${id}`);
    async function datasetStream(id, onChunk, { timeoutMs = 600_000 } = {}) {
        const r = await fetchAnswered('GET', `${base}/api/datasets/${id}/display?preview=false`, () => ({ headers: { 'x-api-key': key }, signal: AbortSignal.timeout(timeoutMs) }));
        if (!r.ok)
            throw new Error(`Galaxy GET /datasets/{id}/display answered HTTP ${r.status}: ${(await bodyOf('GET', '/datasets/{id}/display', r)).slice(0, 200)}`);
        const reader = r.body.getReader();
        let size = 0;
        for (;;) {
            let part;
            try {
                part = await reader.read();
            }
            catch (e) {
                throw new GalaxyNoAnswer(`Galaxy GET /datasets/{id}/display: the answer was cut off after ${size} bytes: ${e?.message}`);
            }
            const { done, value } = part;
            if (done)
                return { bytes: size, more: false };
            size += value.byteLength;
            if (onChunk(value) === false) {
                await reader.cancel().catch(() => { });
                return { bytes: size, more: true };
            }
        }
    }
    async function datasetText(id, maxBytes = READ_WHOLE_MAX) {
        const chunks = [];
        let size = 0;
        const got = await datasetStream(id, (c) => { chunks.push(Buffer.from(c)); size += c.byteLength; return size <= maxBytes; });
        if (got.more || got.bytes > maxBytes)
            throw new DatasetTooLarge(`dataset ${id} is longer than the ${maxBytes} bytes a score reads whole, so this read could not be completed`);
        return { text: Buffer.concat(chunks).toString('utf8'), bytes: got.bytes };
    }
    async function datasetHead(id, maxBytes) {
        const chunks = [];
        let size = 0;
        const got = await datasetStream(id, (c) => { chunks.push(Buffer.from(c)); size += c.byteLength; return size < maxBytes; });
        return { text: Buffer.concat(chunks).subarray(0, maxBytes).toString('utf8'), more: got.more };
    }
    async function datasetSha256(id) {
        const h = createHash('sha256');
        await datasetStream(id, (c) => { h.update(c); return true; });
        return h.digest('hex');
    }
    async function datasetBytes(id, maxBytes = READ_WHOLE_MAX) {
        const chunks = [];
        let size = 0;
        const got = await datasetStream(id, (c) => { chunks.push(Buffer.from(c)); size += c.byteLength; return size <= maxBytes; });
        if (got.more || got.bytes > maxBytes)
            throw new DatasetTooLarge(`dataset ${id} is longer than the ${maxBytes} bytes a score reads whole, so this read could not be completed`);
        return { bytes: Buffer.concat(chunks), size: got.bytes };
    }
    async function datasetToFile(id, path) {
        const fd = openSync(path, 'w');
        try {
            return await datasetStream(id, (c) => { writeSync(fd, c); return true; });
        }
        finally {
            closeSync(fd);
        }
    }
    async function datasetLines(id, onLine) {
        const decoder = new TextDecoder();
        let rest = '';
        let count = 0;
        const take = (text, last) => {
            const parts = (rest + text).split(/\r?\n/);
            rest = last ? '' : parts.pop();
            for (const l of parts) {
                if (l.length > 0) {
                    count += 1;
                    onLine(l);
                }
            }
        };
        const got = await datasetStream(id, (c) => { take(decoder.decode(c, { stream: true }), false); return true; });
        take(decoder.decode(), true);
        return { bytes: got.bytes, lines: count };
    }
    async function uploadUrl(historyId, srcUrl, { name, ext = 'auto', dbkey = '?' } = {}) {
        const r = await post('/tools/fetch', { history_id: historyId, targets: [{ destination: { type: 'hdas' }, elements: [{ src: 'url', url: srcUrl, name, ext, dbkey }] }] });
        return r?.outputs?.[0]?.id;
    }
    async function uploadPaste(historyId, text, { name, ext = 'auto', dbkey = '?' } = {}) {
        const r = await post('/tools/fetch', { history_id: historyId, targets: [{ destination: { type: 'hdas' }, elements: [{ src: 'pasted', paste_content: text, name, ext, dbkey }] }] });
        return r?.outputs?.[0]?.id;
    }
    async function waitDatasetsOk(ids, limitMs = 600_000) {
        const deadline = Date.now() + limitMs;
        for (;;) {
            const states = await Promise.all(ids.map((id) => get(`/datasets/${id}?keys=id,state`).then((d) => d.state)));
            if (states.every((s) => s === 'ok'))
                return;
            const bad = states.find((s) => ['error', 'discarded', 'failed_metadata', 'deferred'].includes(s));
            if (bad)
                throw new Error(`a setup dataset ended in state ${bad}`);
            if (Date.now() > deadline)
                throw new Error(`the setup datasets were not ready after ${Math.round(limitMs / 1000)} s (states ${states.join(', ')})`);
            await sleep(10_000);
        }
    }
    async function sourceOf(d, params) {
        const recorded = sourceUrlOf(d) || (params ? urlInParams(params) : null);
        if (recorded)
            return { url: recorded, urlFrom: 'record' };
        const refs = sourceHashes();
        const size = Number(d?.file_size);
        const same = Number.isFinite(size) ? refs.filter((r) => r.size === size) : [];
        if (!same.length)
            return { url: null, urlFrom: null };
        const own = (Array.isArray(d?.hashes) ? d.hashes : []).find((h) => /^sha-?256$/i.test(String(h?.hash_function || '')) && h?.hash_value);
        const sha = own ? String(own.hash_value).toLowerCase() : await datasetSha256(d.id);
        const hit = same.find((r) => r.sha256 === sha);
        if (hit)
            return { url: hit.url, urlFrom: 'sha256', sha256: sha };
        const unknown = same.filter((r) => !r.sha256);
        if (unknown.length)
            throw new SourceUnproven(`dataset ${d.id} has no recorded URL and the size of ${unknown.map((r) => r.url).join(', ')} (${size} bytes), whose SHA-256 is not known, so its source cannot be told`);
        return { url: null, urlFrom: null, sha256: sha };
    }
    async function provenance(datasetId, { maxJobs = 200 } = {}) {
        const uploads = new Map();
        const jobs = new Map();
        const seen = new Set();
        const queue = [datasetId];
        while (queue.length && jobs.size < maxJobs) {
            const id = queue.shift();
            if (seen.has(id))
                continue;
            seen.add(id);
            const d = await get(`/datasets/${id}`);
            const jobId = d?.creating_job;
            if (!jobId) {
                uploads.set(id, { id, name: d?.name, ...(await sourceOf(d, null)) });
                continue;
            }
            if (jobs.has(jobId))
                continue;
            const j = await jobFull(jobId);
            jobs.set(jobId, { id: jobId, tool_id: j.tool_id, state: j.state });
            if (isUploadTool(j.tool_id)) {
                uploads.set(id, { id, name: d?.name, ...(await sourceOf(d, j.params)) });
                continue;
            }
            for (const v of Object.values(j.inputs || {}))
                if (v?.id && (v.src === 'hda' || v.src === 'ldda'))
                    queue.push(v.id);
        }
        return { uploads: [...uploads.values()], jobs: [...jobs.values()] };
    }
    async function okAnalysisJobs(historyId) {
        const jobs = (await jobsOf(historyId)).filter((j) => j.state === 'ok' && !isUpload(j));
        const out = [];
        for (const j of jobs)
            out.push(await jobFull(j.id));
        return out;
    }
    async function toolLike(idPart) {
        const found = (await get(`/tools?q=${encodeURIComponent(idPart)}`)) || [];
        const ids = (Array.isArray(found) ? found : []).filter((t) => typeof t === 'string' && t.toLowerCase().includes(idPart.toLowerCase()));
        if (!ids.length)
            return null;
        const tool = await get(`/tools/${encodeURIComponent(ids[0])}?io_details=true`);
        return tool;
    }
    return { url: base, asOf, get, post, put, del, historiesNamed, historyNamed, historyById, newHistory, jobsOf, jobFull, jobTimes, unfinishedJobCounts, itemsOf, datasetShow, datasetText, datasetHead, datasetSha256, datasetBytes, datasetToFile, datasetLines, uploadUrl, uploadPaste, waitDatasetsOk, provenance, okAnalysisJobs, toolLike };
}
let SOURCE_HASHES = null;
function sourceHashes() {
    if (SOURCE_HASHES)
        return SOURCE_HASHES;
    const file = new URL('../../bench/source-hashes.json', import.meta.url);
    const sources = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).sources || [] : [];
    SOURCE_HASHES = sources.flatMap((x) => (x.variants || []).map((v) => ({ url: x.url, size: Number(v.size), sha256: v.sha256 ? String(v.sha256).toLowerCase() : null })));
    return SOURCE_HASHES;
}
function sourceUrlOf(d) {
    const s = Array.isArray(d?.sources) ? d.sources.find((x) => x?.source_uri) : null;
    return s?.source_uri || null;
}
function urlInParams(params) {
    let found = null;
    const walk = (v, depth) => {
        if (found || depth > 8 || v === null || v === undefined)
            return;
        if (typeof v === 'string') {
            if (/^https?:\/\//.test(v)) {
                found = v;
                return;
            }
            if (v.startsWith('{') || v.startsWith('[')) {
                try {
                    walk(JSON.parse(v), depth + 1);
                }
                catch { }
            }
            return;
        }
        if (typeof v === 'object')
            for (const x of Object.values(v))
                walk(x, depth + 1);
    };
    walk(params, 0);
    return found;
}
export function paramValues(params, name) {
    const out = [];
    const walk = (v, depth) => {
        if (depth > 10 || v === null || v === undefined)
            return;
        if (typeof v === 'string') {
            if (v.startsWith('{') || v.startsWith('[')) {
                try {
                    walk(JSON.parse(v), depth + 1);
                }
                catch { }
            }
            return;
        }
        if (Array.isArray(v)) {
            for (const x of v)
                walk(x, depth + 1);
            return;
        }
        if (typeof v === 'object') {
            for (const [k, x] of Object.entries(v)) {
                if (k === name)
                    out.push(typeof x === 'string' && /^".*"$/.test(x) ? x.slice(1, -1) : x);
                walk(x, depth + 1);
            }
        }
    };
    walk(params, 0);
    return out;
}
export function toolDeclares(tool, name) {
    let found = false;
    const walk = (inputs) => {
        for (const i of inputs || []) {
            if (found)
                return;
            if (i?.name === name) {
                found = true;
                return;
            }
            walk(i?.inputs);
            for (const c of i?.cases || [])
                walk(c?.inputs);
        }
    };
    walk(tool?.inputs);
    return found;
}
