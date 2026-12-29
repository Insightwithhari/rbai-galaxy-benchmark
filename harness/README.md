# The harness

This folder holds the code that sent each benchmark question to each system, recorded the run, and judged it from
Galaxy. It is the code as it was used for the paper, with keys, private identifiers and machine paths removed.

| File | What it does |
| --- | --- |
| `scripts/galaxy-cli-bench.mjs` | Runs the benchmark: sends each question to a system, records the run, reads the run's Galaxy history and judges it. |
| `scripts/galaxy-bench/cases.mjs` | Every task, its questions and its checks, each with a description of what it reads and why. |
| `scripts/galaxy-bench/galaxy.mjs` | Reads Galaxy: histories, jobs and outputs, read whole and page by page, and traces each output back to the question's own data. |
| `scripts/galaxy-bench/galaxy-created-before.mjs` | The same reader for the paper's rule: the jobs, datasets and workflow runs that the system made before its run ended, read once Galaxy has finished them. A job that was submitted in time counts even if it was still waiting in Galaxy's queue. |
| `scripts/galaxy-bench/mcp-arm.mjs` | The standard MCP client that ran galaxy-mcp 1.12.0 with GPT-6 Luna. |
| `scripts/galaxy-bench/builtin-mcp.mjs` | The same client for Galaxy's built-in MCP server; it keeps the Galaxy key out of the model's view and adds it to each call itself. |
| `scripts/galaxy-bench/orbit-arm.mjs` | Starts Orbit 0.9.1's own command line and answers its approval requests with one fixed reply. |
| `bench/source-hashes.json` | Galaxy's own SHA-256 fingerprints of the question files, used to trace an upload back to the question's data. |

## What you need to run it

- Node.js 24, and `npm install` in this folder (the official TypeScript MCP SDK 1.27.1).
- For galaxy-mcp: Python 3.10 and `pip install galaxy-mcp==1.12.0`.
- For Orbit: `npm install @galaxyproject/orbit@0.9.1`.
- For the RBAi Galaxy Agent: RBAi's command line (`npm install -g rbai-cli`) signed in with `rbai auth login`.
- A Galaxy account and its API key in the environment variable `GALAXY_API_KEY`.
- An endpoint for the AI model and its key, in `LUNA_URL` and `LUNA_KEY`.
