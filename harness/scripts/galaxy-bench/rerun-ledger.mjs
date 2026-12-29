import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
export function makeLedger({ dir, capUsd, folder }) {
    mkdirSync(dir, { recursive: true });
    const file = join(dir, 'ledger.jsonl');
    let others = 0;
    let mine = 0;
    let readAt = 0;
    const othersNow = () => {
        if (Date.now() - readAt < 20_000)
            return others;
        readAt = Date.now();
        let sum = 0;
        if (existsSync(file))
            for (const l of readFileSync(file, 'utf8').split('\n')) {
                if (!l)
                    continue;
                try {
                    const x = JSON.parse(l);
                    if (x.folder !== folder && !x.kind)
                        sum += Number(x.usd) || 0;
                }
                catch { }
            }
        others = sum;
        return others;
    };
    return {
        file, capUsd,
        charge(key, usd) {
            mine += Number(usd) || 0;
            appendFileSync(file, `${JSON.stringify({ at: new Date().toISOString(), folder, key, usd })}\n`);
            return false;
        },
        total() { readAt = 0; return mine + othersNow(); },
    };
}
