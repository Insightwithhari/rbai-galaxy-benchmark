import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
export const BUILTIN_MCP_PATH = '/api/mcp';
export const KEY_ARGUMENT = 'api_key';
export function modelViewOf(tool) {
    const schema = tool.inputSchema && typeof tool.inputSchema === 'object' ? tool.inputSchema : { type: 'object', properties: {} };
    const properties = { ...(schema.properties || {}) };
    delete properties[KEY_ARGUMENT];
    const required = Array.isArray(schema.required) ? schema.required.filter((r) => r !== KEY_ARGUMENT) : undefined;
    const inputSchema = { ...schema, properties, ...(required ? { required } : {}) };
    return { ...tool, inputSchema };
}
export async function startBuiltinMcp({ galaxyUrl, galaxyKey, path = BUILTIN_MCP_PATH }) {
    const url = new URL(`${galaxyUrl.replace(/\/+$/, '')}${path}`);
    const transport = new StreamableHTTPClientTransport(url);
    const sdk = new Client({ name: 'rbai-galaxy-bench', version: '1.0.0' }, { capabilities: {} });
    await sdk.connect(transport, { timeout: 180_000 });
    const rawTools = [];
    let cursor;
    do {
        const page = await sdk.listTools(cursor ? { cursor } : {}, { timeout: 180_000 });
        rawTools.push(...(page.tools || []));
        cursor = page.nextCursor;
    } while (cursor);
    const client = {
        request: (req, schema, opts) => {
            if (req?.method !== 'tools/call')
                return sdk.request(req, schema, opts);
            const params = { ...req.params, arguments: { ...(req.params?.arguments || {}), [KEY_ARGUMENT]: galaxyKey } };
            return sdk.request({ ...req, params }, schema, opts);
        },
    };
    return {
        client, sdk, pid: null, url: url.toString(),
        rawTools, tools: rawTools.map(modelViewOf),
        server: sdk.getServerVersion() || null,
        protocolVersion: transport.protocolVersion ?? null,
        instructions: sdk.getInstructions() || '',
        stderr: () => '',
        close: async () => { await sdk.close().catch(() => { }); },
    };
}
