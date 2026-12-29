import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const fileKey = (key) => String(key).replace(/[^a-z0-9-]+/gi, '_');
export const gateFile = (dir, kind, key, system) => join(dir, `${kind}-${fileKey(key)}-${system}.json`);
export const readGate = (dir, kind, key, system) => {
    const f = gateFile(dir, kind, key, system);
    if (!existsSync(f))
        return null;
    try {
        return JSON.parse(readFileSync(f, 'utf8'));
    }
    catch {
        return { unreadable: true };
    }
};
export function pairGate(args, { out }) {
    const flag = (name) => { const a = args.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : ''; };
    const dir = flag('gate') || null;
    const system = flag('gate-system') || null;
    const gated = new Set(flag('gated').split(',').map((s) => s.trim()).filter(Boolean));
    const sendByText = flag('send-by');
    const sendBy = sendByText ? Date.parse(sendByText) : null;
    if (sendByText && !Number.isFinite(sendBy))
        throw new Error(`--send-by=${sendByText} is not a time`);
    if (dir && !system)
        throw new Error('--gate needs --gate-system');
    if (dir)
        mkdirSync(dir, { recursive: true });
    const isGated = (v) => Boolean(dir) && (gated.has(v.key) || gated.has(v.case.id));
    const mark = (kind, key, data = {}) => {
        if (!dir)
            return;
        writeFileSync(gateFile(dir, kind, key, system), JSON.stringify({ key, system, kind, at: new Date().toISOString(), ...data }, null, 2));
    };
    async function waitForGo(v) {
        if (!isGated(v))
            return { go: true };
        let said = false;
        for (;;) {
            const cancel = readGate(dir, 'cancel', v.key, system);
            if (cancel)
                return { cancel: cancel.why || 'cancelled by the coordinator' };
            if (readGate(dir, 'go', v.key, system))
                return { go: true };
            if (existsSync(join(out, 'STOP')))
                return { cancel: 'a STOP file in the run folder' };
            if (sendBy !== null && Date.now() > sendBy)
                return { cancel: `its go did not come by the send-by time ${sendByText}` };
            if (!said) {
                console.log(`  [${v.key}] waits for its go (${gateFile(dir, 'go', v.key, system)})`);
                said = true;
            }
            await sleep(15_000);
        }
    }
    const pastSendBy = () => sendBy !== null && Date.now() > sendBy;
    return { dir, system, sendBy, sendByText, isGated, mark, waitForGo, pastSendBy };
}
