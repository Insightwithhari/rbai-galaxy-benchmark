"""Record what galaxy-mcp serves, for the galaxy-mcp arm of the benchmark.

It starts galaxy-mcp over stdio as an MCP client does, with GALAXY_URL and GALAXY_API_KEY from this
process's environment only, and writes one JSON file: the server's name and version from initialize,
its instructions, every tool it lists (name, description, input schema, annotations, FastMCP tags) with
the sizes the rbai CLI bounds, and the Galaxy server's URL and version from get_server_info. The key is
never written: no field of initialize, tools/list or get_server_info carries it.

The rbai CLI's bounds (apps/cli/src/local/toolServers.ts, the CLI built from cca8a534): at most 100 tools,
a description cut at 2,000 characters, and a schema over 20,000 characters sent as an empty object schema.
The file names each tool those bounds would change, so the arm's method can say what the model saw.

Usage (PowerShell; the key goes to this process only):
  $env:GALAXY_URL = 'https://usegalaxy.eu'
  $env:GALAXY_API_KEY = [Environment]::GetEnvironmentVariable('RBAI_GALAXY_EU_TEST_KEY','User')
  <venv>\\Scripts\\python.exe scripts/galaxy-bench/galaxy-mcp-list.py <galaxy-mcp.exe> <out.json>
  Remove-Item Env:GALAXY_API_KEY
"""

import asyncio
import json
import os
import sys
from datetime import datetime, timezone

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

DESCRIPTION_MAX = 2_000
SCHEMA_MAX = 20_000
TOOLS_MAX = 100


async def list_all(session):
    tools, cursor = [], None
    while True:
        res = await session.list_tools(cursor=cursor) if cursor else await session.list_tools()
        tools.extend(res.tools)
        cursor = getattr(res, "nextCursor", None)
        if not cursor:
            return tools


async def main(command, out_path):
    params = StdioServerParameters(command=command, args=[], env=dict(os.environ))
    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            init = await session.initialize()
            tools = await list_all(session)
            info = await session.call_tool("get_server_info", {})
    text = "".join(getattr(c, "text", "") for c in info.content)
    try:
        payload = json.loads(text)
    except ValueError:
        payload = {"unparsed": text[:500]}
    data = payload.get("data", payload) if isinstance(payload, dict) else {}
    rows = []
    for t in tools:
        schema = json.dumps(t.inputSchema, separators=(",", ":"))
        desc = (t.description or t.title or "").strip()
        ann = t.annotations.model_dump(exclude_none=True) if t.annotations else {}
        meta = t.meta or {}
        tags = (meta.get("_fastmcp") or meta.get("fastmcp") or {}).get("tags") if isinstance(meta, dict) else None
        rows.append({
            "name": t.name,
            "title": t.title,
            "description": desc,
            "descriptionChars": len(desc),
            "schemaChars": len(schema),
            "inputSchema": t.inputSchema,
            "annotations": ann,
            "tags": tags,
            "cliCutsDescription": len(desc) > DESCRIPTION_MAX,
            "cliEmptiesSchema": len(schema) > SCHEMA_MAX,
        })
    out = {
        "readAt": datetime.now(timezone.utc).isoformat(),
        "server": {"name": init.serverInfo.name, "version": init.serverInfo.version},
        "protocolVersion": init.protocolVersion,
        "instructions": init.instructions,
        "instructionsChars": len(init.instructions or ""),
        "galaxy": {"url": data.get("url"), "version": data.get("version"), "unsupported_tools": data.get("unsupported_tools")},
        "toolCount": len(rows),
        "overToolsMax": max(0, len(rows) - TOOLS_MAX),
        "descriptionsCut": [r["name"] for r in rows if r["cliCutsDescription"]],
        "schemasEmptied": [r["name"] for r in rows if r["cliEmptiesSchema"]],
        "allToolsJsonChars": len(json.dumps([{"name": r["name"], "description": r["description"][:DESCRIPTION_MAX], "inputSchema": r["inputSchema"]} for r in rows], separators=(",", ":"))),
        "tools": rows,
    }
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, indent=2, ensure_ascii=False)
    print(f"{out['server']['name']} {out['server']['version']}: {len(rows)} tools, instructions {out['instructionsChars']} chars, "
          f"descriptions cut {len(out['descriptionsCut'])}, schemas emptied {len(out['schemasEmptied'])}, "
          f"Galaxy {data.get('url')} {json.dumps(data.get('version'))[:80]}")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
