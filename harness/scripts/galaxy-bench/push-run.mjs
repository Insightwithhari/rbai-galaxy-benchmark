#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readdirSync, readFileSync, statSync, unlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (args) => {
    const r = spawnSync('git', args, { encoding: 'utf8', timeout: 300_000, windowsHide: true, maxBuffer: 64 * 2 ** 20 });
    const clean = (s) => String(s || '').split('\n').filter((l) => !/^warning: in the working copy of/.test(l)).join('\n');
    return { ...r, stderr: clean(r.stderr), stdout: r.stdout || '' };
};
export function secretsOf({ galaxyKey, lunaKey, lunaUrl }) {
    let host = null;
    try {
        host = lunaUrl ? new URL(lunaUrl).hostname : null;
    }
    catch {
        host = null;
    }
    return [galaxyKey, lunaKey, lunaUrl, host, host ? host.split('.')[0] : null].filter((v) => typeof v === 'string' && v.length >= 8);
}
function filesUnder(paths) {
    const out = [];
    const walk = (p) => {
        if (!existsSync(p))
            return;
        if (statSync(p).isDirectory())
            for (const f of readdirSync(p))
                walk(join(p, f));
        else
            out.push(p);
    };
    for (const p of paths)
        walk(p);
    return out;
}
export function secretHits(paths, secrets) {
    const hits = [];
    for (const f of filesUnder(paths)) {
        const text = readFileSync(f, 'latin1');
        if (secrets.some((s) => text.includes(s)))
            hits.push(f);
    }
    return hits;
}
async function withGitLock(fn) {
    const gitDir = resolve(git(['rev-parse', '--git-dir']).stdout.trim());
    const lock = join(gitDir, 'galaxy-bench-push.lock');
    for (let waited = 0;; waited++) {
        try {
            closeSync(openSync(lock, 'wx'));
            break;
        }
        catch (e) {
            if (e.code !== 'EEXIST')
                throw e;
            try {
                if (Date.now() - statSync(lock).mtimeMs > 15 * 60_000)
                    unlinkSync(lock);
            }
            catch { }
            if (waited > 360)
                throw new Error(`the push lock ${lock} was held for over 30 minutes`);
            await sleep(5_000);
        }
    }
    try {
        return await fn();
    }
    finally {
        try {
            unlinkSync(lock);
        }
        catch { }
    }
}
export async function pushRun({ paths, message, secrets }) {
    const present = paths.filter((p) => existsSync(p) && git(['check-ignore', '-q', p]).status !== 0);
    if (!present.length)
        return { ok: false, why: 'none of the paths exists outside .gitignore' };
    const hits = secretHits(present, secrets);
    if (hits.length)
        return { ok: false, why: `a key or the endpoint was found in ${hits.length} file(s), so nothing was pushed: ${hits.join(', ')}` };
    return withGitLock(async () => {
        const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']).stdout.trim();
        if (!branch || branch === 'HEAD' || branch === 'main')
            return { ok: false, why: `the worktree is on ${branch || 'no branch'}, so nothing was pushed` };
        const add = git(['add', '--', ...present]);
        if (add.status !== 0)
            return { ok: false, why: `git add failed: ${(add.stderr || add.stdout).trim()}` };
        const staged = git(['diff', '--cached', '--name-only', '--', ...present]).stdout.trim();
        if (staged) {
            const c = git(['commit', '-q', '-m', message, '--', ...present]);
            if (c.status !== 0)
                return { ok: false, why: `git commit failed: ${(c.stderr || c.stdout).trim()}` };
        }
        for (let attempt = 0; attempt < 3; attempt++) {
            const p = git(['push', '-q', 'origin', `HEAD:${branch}`]);
            if (p.status === 0)
                return { ok: true, commit: git(['rev-parse', 'HEAD']).stdout.trim(), branch, committed: Boolean(staged) };
            if (attempt === 2)
                return { ok: false, why: `git push failed: ${(p.stderr || p.stdout).trim()}` };
            const r = git(['pull', '-q', '--rebase', '--autostash', 'origin', branch]);
            if (r.status !== 0) {
                git(['rebase', '--abort']);
                return { ok: false, why: `the push was rejected and the rebase failed: ${(r.stderr || r.stdout).trim()}` };
            }
        }
        return { ok: false, why: 'unreachable' };
    });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const message = (process.argv.find((a) => a.startsWith('--message=')) || '').slice('--message='.length);
    const paths = process.argv.slice(2).filter((a) => !a.startsWith('--'));
    if (!message || !paths.length) {
        console.error('usage: node scripts/galaxy-bench/push-run.mjs --message="<subject>" <path> [more paths]');
        process.exit(2);
    }
    const secrets = secretsOf({ galaxyKey: process.env.GALAXY_API_KEY, lunaKey: process.env.LUNA_KEY, lunaUrl: process.env.LUNA_URL });
    if (secrets.length < 3) {
        console.error('GALAXY_API_KEY, LUNA_KEY and LUNA_URL are needed for the secret check. Nothing was pushed.');
        process.exit(2);
    }
    const r = await pushRun({ paths, message, secrets });
    console.log(r.ok ? `pushed ${r.commit} to ${r.branch}${r.committed ? '' : ' (nothing new to commit)'}` : `not pushed: ${r.why}`);
    process.exit(r.ok ? 0 : 1);
}
