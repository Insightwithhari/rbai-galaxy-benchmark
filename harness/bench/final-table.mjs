#!/usr/bin/env node
import { readFileSync } from 'node:fs';
const rows = process.argv.slice(2).flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).results.map((y) => ({ ...y, file: f })));
const per = (y) => (y.credits > 0 && y.creditTokens ? ((y.creditTokens.turn || 0) + (y.creditTokens.afterTurn || 0)) / y.credits : 1000);
const f1 = (n) => (Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '-');
const counts = (y) => {
    if (!y.done)
        return 'to read';
    if (y.verdict === 'NO ANSWER' || y.verdict === 'SETUP FAILED')
        return `no (${y.verdict.toLowerCase()})`;
    if (y.pathOk !== true)
        return `no (path ${y.pathOk})`;
    if ((y.spansDeploy || []).length)
        return `no (deploy ${y.spansDeploy.map((s) => s.slice(0, 8)).join(', ')})`;
    return 'yes';
};
const failedOf = (y) => (y.failed?.length ? y.failed.map((c) => `\`${c}\``).join(', ') : 'none');
console.log('| Run | Tier | Class | At the deadline | Checks failed then | Late read | Read late by (min) | Credits: turn + after the turn | Turn (min) | Tool calls (failed) | Production | Counts | Chat |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const y of rows) {
    const p = per(y);
    const turn = (y.creditTokens?.turn ?? y.streamCreditTokens ?? 0) / p;
    const after = (y.creditTokens?.afterTurn ?? 0) / p;
    const late = y.lateRead ? `${y.lateRead.verdict}${y.lateRead.failed?.length ? ` (${y.lateRead.failed.map((c) => `\`${c}\``).join(', ')})` : ''}` : (y.done ? 'none (read on time)' : '-');
    const lateBy = y.lateByMs != null ? Math.round(y.lateByMs / 60000) : (y.done ? 0 : '-');
    const calls = Array.isArray(y.toolCalls) ? y.toolCalls.length : (y.toolCalls ?? '-');
    const failedCalls = Array.isArray(y.toolErrors) ? y.toolErrors.length : (y.toolErrors ?? '-');
    console.log(`| ${y.key} | ${y.tier} | ${y.class} | ${y.done ? y.verdict : 'not read yet'} | ${y.done ? failedOf(y) : '-'} | ${late} | ${lateBy} | ${f1(turn)} + ${f1(after)} | ${f1((y.turnMs || 0) / 60000)} | ${calls} (${failedCalls}) | ${y.production ? y.production.slice(0, 8) : '-'} | ${counts(y)} | \`${y.sessionId || '-'}\` |`);
}
const tiers = [...new Set(rows.map((y) => y.tier))];
console.log('\n| Tier | Runs | Read | Count | PASS at the deadline (of those that count) | PASS in the late read | Credits: turns + after the turns | Mean turn (min) |');
console.log('|---|---|---|---|---|---|---|---|');
for (const t of tiers) {
    const ys = rows.filter((y) => y.tier === t);
    const read = ys.filter((y) => y.done);
    const c = read.filter((y) => counts(y) === 'yes');
    const turn = ys.reduce((s, y) => s + (y.creditTokens?.turn ?? y.streamCreditTokens ?? 0) / per(y), 0);
    const after = ys.reduce((s, y) => s + (y.creditTokens?.afterTurn ?? 0) / per(y), 0);
    console.log(`| ${t} | ${ys.length} | ${read.length} | ${c.length} | ${c.filter((y) => y.verdict === 'PASS').length} | ${c.filter((y) => (y.lateRead ? y.lateRead.verdict : y.verdict) === 'PASS').length} | ${f1(turn)} + ${f1(after)} | ${f1(ys.reduce((s, y) => s + (y.turnMs || 0), 0) / 60000 / Math.max(1, ys.length))} |`);
}
