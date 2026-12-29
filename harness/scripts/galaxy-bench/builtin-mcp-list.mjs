import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CallToolResultSchema } from '@modelcontextprotocol/sdk/types.js';
import { functionToolsOf, systemPromptOf, toolOutputOf } from './mcp-arm.mjs';
import { startBuiltinMcp } from './builtin-mcp.mjs';
const U = (process.env.GALAXY_URL || 'https://usegalaxy.eu').replace(/\/+$/, '');
const K = process.env.GALAXY_API_KEY;
const outDir = process.argv[2] || join('.agents', 'tasks', 'galaxy-night', 'bench', 'galaxy-builtin-mcp');
if (!K) {
    console.error('GALAXY_API_KEY required');
    process.exit(2);
}
const sha256 = (t) => createHash('sha256').update(t).digest('hex');
const scrub = (t) => String(t).split(K).join('[a secret]');
const version = await fetch(`${U}/api/version`).then((r) => r.json());
const s = await startBuiltinMcp({ galaxyUrl: U, galaxyKey: K });
try {
    const functionTools = functionToolsOf(s.tools);
    const info = await s.client.request({ method: 'tools/call', params: { name: 'get_server_info', arguments: {} } }, CallToolResultSchema, { timeout: 60_000 })
        .then((r) => ({ isError: r.isError === true, text: toolOutputOf(r).slice(0, 4_000) }))
        .catch((e) => ({ error: e.message }));
    const system = systemPromptOf(s.instructions);
    const record = {
        readAt: new Date().toISOString(), galaxyUrl: U, galaxyVersion: version, mcpUrl: s.url,
        server: s.server, protocolVersion: s.protocolVersion,
        instructions: s.instructions, instructionsChars: s.instructions.length,
        systemPromptChars: system.length, systemPromptSha256: sha256(system),
        toolCount: s.rawTools.length, toolNames: s.rawTools.map((t) => t.name),
        toolsTakingKey: s.rawTools.filter((t) => t.inputSchema?.properties?.api_key).map((t) => t.name),
        rawToolsChars: JSON.stringify(s.rawTools).length, rawToolsSha256: sha256(JSON.stringify(s.rawTools)),
        modelToolsChars: JSON.stringify(functionTools).length, modelToolsSha256: sha256(JSON.stringify(functionTools)),
        getServerInfo: info,
        rawTools: s.rawTools, modelTools: functionTools,
    };
    mkdirSync(outDir, { recursive: true });
    const file = join(outDir, `tools-${String(version.version_major || 'unknown')}-${record.readAt.slice(0, 10)}.json`);
    writeFileSync(file, scrub(JSON.stringify(record, null, 2)));
    console.log(`Galaxy ${version.version_major}.${version.version_minor} at ${U}; ${s.url}: server ${JSON.stringify(s.server)}, ${record.toolCount} tools (${record.toolsTakingKey.length} take api_key), instructions ${record.instructionsChars} chars; get_server_info ${info.error ? `failed: ${scrub(info.error)}` : info.isError ? `error: ${scrub(info.text.slice(0, 200))}` : 'answered'}`);
    console.log(`wrote ${file}`);
}
finally {
    await s.close();
}
