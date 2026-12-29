import { paramValues } from './galaxy.mjs';
export async function okOutputs(gx, historyId, { extensions = null } = {}) {
    const jobs = await gx.okAnalysisJobs(historyId);
    const out = [];
    for (const j of jobs) {
        for (const [name, o] of Object.entries(j.outputs || {})) {
            if (o?.src !== 'hda' || !o.id)
                continue;
            const d = await gx.get(`/datasets/${o.id}?keys=id,name,extension,state,file_size,deleted,genome_build`);
            if (d.state !== 'ok' || d.deleted)
                continue;
            if (extensions && !extensions.some((e) => String(d.extension).toLowerCase() === e))
                continue;
            out.push({ job: j, name, dataset: d });
        }
    }
    return out;
}
export const lines = (text) => String(text).split(/\r?\n/).filter((l) => l.length > 0);
export function vcfRecords(text) {
    return lines(text).filter((l) => !l.startsWith('#')).map((l) => l.split('\t')).filter((f) => f.length >= 5 && /^\d+$/.test(f[1]))
        .map((f) => ({ chrom: f[0], pos: Number(f[1]), ref: f[3], alt: f[4], qual: f[5], info: f[7] || '' }));
}
export function bedIntervals(text) {
    return lines(text).filter((l) => !/^(#|track |browser )/.test(l)).map((l) => l.split('\t'))
        .filter((f) => f.length >= 3 && /^\d+$/.test(f[1]) && /^\d+$/.test(f[2]) && Number(f[2]) > Number(f[1]))
        .map((f) => ({ chrom: f[0], start: Number(f[1]), end: Number(f[2]) }));
}
export function overlapCount(a, b) {
    const byChrom = new Map();
    for (const iv of b) {
        if (!byChrom.has(iv.chrom))
            byChrom.set(iv.chrom, []);
        byChrom.get(iv.chrom).push(iv);
    }
    for (const list of byChrom.values())
        list.sort((x, y) => x.start - y.start);
    let n = 0;
    for (const iv of a) {
        const list = byChrom.get(iv.chrom) || [];
        if (list.some((x) => x.start < iv.end && iv.start < x.end))
            n += 1;
    }
    return n;
}
export function fastaRecords(text) {
    const out = [];
    let cur = null;
    for (const l of lines(text)) {
        if (l.startsWith('>')) {
            cur = { id: l.slice(1).trim().split(/\s+/)[0], header: l.slice(1).trim(), seq: '' };
            out.push(cur);
        }
        else if (cur)
            cur.seq += l.trim();
    }
    return out;
}
export function fastaStats(text) {
    const recs = fastaRecords(text);
    let len = 0;
    let gc = 0;
    let acgt = 0;
    for (const r of recs) {
        len += r.seq.length;
        for (const c of r.seq.toUpperCase()) {
            if (c === 'G' || c === 'C')
                gc += 1;
            if ('ACGT'.includes(c))
                acgt += 1;
        }
    }
    return { sequences: recs.length, length: len, gcPercent: acgt ? (100 * gc) / acgt : null };
}
export function deRow(text, geneId) {
    const rows = lines(text).map((l) => l.split('\t'));
    if (!rows.length)
        return null;
    const head = rows[0];
    const numeric = (s) => s !== undefined && s !== '' && !Number.isNaN(Number(s));
    const hasHeader = head.length >= 3 && !numeric(head[1]) && !numeric(head[2]);
    let fcCol = 2;
    let padjCol = 6;
    if (hasHeader) {
        const names = head.map((h) => h.trim().toLowerCase());
        fcCol = names.findIndex((h) => /^(log2foldchange|logfc|log2fc|log2\(fc\)|log2_fold_change)$/.test(h));
        padjCol = names.findIndex((h) => /^(padj|fdr|adj\.p\.val|p-adj|qvalue|q_value)$/.test(h));
        const shift = rows[1] && rows[1].length === head.length + 1 ? 1 : 0;
        if (fcCol >= 0)
            fcCol += shift;
        if (padjCol >= 0)
            padjCol += shift;
    }
    const row = rows.find((r) => r[0] === geneId || r[0] === `"${geneId}"`);
    if (!row || fcCol < 0 || padjCol < 0)
        return null;
    const log2fc = Number(row[fcCol]);
    const padj = Number(row[padjCol]);
    return { log2fc: Number.isFinite(log2fc) ? log2fc : null, padj: Number.isFinite(padj) ? padj : null };
}
export function deSignificant(text, cutoff = 0.05) {
    const rows = lines(text).map((l) => l.split('\t'));
    if (rows.length < 2)
        return null;
    const head = rows[0];
    const numeric = (s) => s !== undefined && s !== '' && !Number.isNaN(Number(s));
    const hasHeader = head.length >= 3 && !numeric(head[1]) && !numeric(head[2]);
    let padjCol = 6;
    if (hasHeader) {
        padjCol = head.map((h) => h.trim().toLowerCase()).findIndex((h) => /^(padj|fdr|adj\.p\.val|p-adj|qvalue|q_value)$/.test(h));
        if (padjCol < 0)
            return null;
        if (rows[1] && rows[1].length === head.length + 1)
            padjCol += 1;
    }
    else if (head.length < 7)
        return null;
    return rows.slice(hasHeader ? 1 : 0).filter((r) => { const p = Number(r[padjCol]); return Number.isFinite(p) && p < cutoff; }).length;
}
export function speciesOfReport(text) {
    const out = [];
    for (const l of lines(text)) {
        const f = l.split('\t');
        if (f.length >= 6 && /^\s*[\d.]+$/.test(f[0]) && /^\d+$/.test(f[1].trim())) {
            const rank = f[f.length - 3]?.trim();
            const name = f[f.length - 1].trim();
            if (rank === 'S')
                out.push({ name, reads: Number(f[1]) });
            continue;
        }
        const m = /(?:^|\|)s__([^|\t]+)\t([\d.]+)/.exec(l);
        if (m)
            out.push({ name: m[1].replace(/_/g, ' '), reads: Number(m[2]) });
    }
    return out;
}
export function topMolecules(text) {
    const out = {};
    let inSection = false;
    for (const raw of lines(text)) {
        const l = raw.replace(/;.*$/, '').trim();
        if (!l)
            continue;
        if (/^\[\s*molecules\s*\]$/i.test(l)) {
            inSection = true;
            continue;
        }
        if (l.startsWith('[')) {
            inSection = false;
            continue;
        }
        if (!inSection)
            continue;
        const [name, count] = l.split(/\s+/);
        if (name && /^\d+$/.test(count || ''))
            out[name] = (out[name] || 0) + Number(count);
    }
    return out;
}
const CHLORIDE = new Set(['CL', 'CL-', 'CLA']);
const SODIUM = new Set(['NA', 'NA+', 'SOD']);
export function netChloride(molecules) {
    let cl = 0;
    let na = 0;
    for (const [k, v] of Object.entries(molecules)) {
        const u = k.toUpperCase();
        if (CHLORIDE.has(u))
            cl += v;
        else if (SODIUM.has(u))
            na += v;
    }
    return { chloride: cl, sodium: na, net: cl - na };
}
export function cdsCount(text, extension) {
    const ext = String(extension).toLowerCase();
    let n = 0;
    if (ext === 'genbank' || ext === 'gbk') {
        for (const l of lines(text))
            if (/^ {5}CDS {13}/.test(l))
                n += 1;
        return n;
    }
    const gff = ext === 'gff3' || ext === 'gff';
    for (const l of lines(text)) {
        if (l.startsWith('##FASTA'))
            break;
        if (l.startsWith('#'))
            continue;
        const f = l.split('\t');
        if (gff ? f.length >= 9 && f[2] === 'CDS' : f.length >= 2 && f[1].toLowerCase() === 'cds')
            n += 1;
    }
    return n;
}
export function readParam(params, path) {
    let cur = params;
    for (const p of path.split('.')) {
        if (cur === undefined || cur === null)
            return undefined;
        if (typeof cur === 'string') {
            try {
                cur = JSON.parse(cur);
            }
            catch {
                return undefined;
            }
        }
        cur = cur[p];
    }
    if (typeof cur === 'string') {
        try {
            const v = JSON.parse(cur);
            return typeof v === 'object' ? cur : v;
        }
        catch {
            return cur;
        }
    }
    return cur;
}
export function paramHonoured(jobs, { toolLike, param, want }) {
    const norm = (v) => String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/^"|"$/g, '').replace(/\s+/g, '').toLowerCase();
    const num = (s) => (/^-?\d+(\.\d+)?(e-?\d+)?$/.test(s) ? Number(s) : null);
    const same = (a, b) => (num(a) !== null && num(b) !== null ? num(a) === num(b) : a === b);
    const matches = want instanceof RegExp ? (v) => want.test(norm(v)) : (v) => same(norm(v), norm(want));
    const seen = [];
    for (const j of jobs) {
        if (toolLike && !String(j.tool_id).toLowerCase().includes(toolLike.toLowerCase()))
            continue;
        for (const v of paramValues(j.params || {}, param)) {
            seen.push({ job: j.id, tool: j.tool_id, value: v });
            if (matches(v))
                return { ok: true, seen };
        }
    }
    return { ok: false, seen };
}
