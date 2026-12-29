```orbit-job
job_id: 4838ba20a6d86765a752a452c3e4fe07
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: beer-abj044
label: Upload ABJ044 FASTQ as fastqsanger
tool_id: upload1
submitted_at: 2026-11-30T15:05:48.601Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PFV7SSRGPRDT180H3AY0NH
history_id: 11ac94870d0bb33a157e495cde9fc79a
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765a752a452c3e4fe07","tool_id":"upload1","tool_version":"1.1.7"}]
```

## Requested analysis: ABJ044 read classification {#beer-abj044}

Target history: [rbai-bench beer 1796050759789](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a157e495cde9fc79a).

- Requested input: `ABJ044_c38189e89895cdde6770a18635db438c8a00641b.fastq`, uploaded by URL as `fastqsanger` (job [URL upload](https://usegalaxy.eu/jobs/4838ba20a6d86765a752a452c3e4fe07/view)); Galaxy returned dataset `40160950115d555e36cbc5cc4e9387f1`, currently queued.
- Requested processing chain: Porechop → fastp single-end (adapter trimming disabled; qualified quality Phred 10) → Kraken2 (prebuilt RefSeq PlusPF; scientific names; report).
- Verification: after each Galaxy job reaches a terminal state, inspect output status, datatype, size, and FASTQ/report preview; confirm Kraken2 produced classification output and report.

```orbit-proposal
proposal_id: prop-811ndr
step_anchor: beer-abj044
label: Porechop adapter trimming
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/porechop/porechop/0.2.4+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a157e495cde9fc79a
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555e36cbc5cc4e9387f1"}]
overrides: [{"param":"format","value":"fastq","rationale":"Preserve reads and their quality scores in FASTQ format for the downstream fastp step."},{"param":"adapter_search_settings|scoring_scheme","value":"3,-6,-5,-2","rationale":"Use the Porechop wrapper's documented default alignment scoring scheme."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: 1ed3bd49fd5d57b4453902bb81cf4e8fe6d51b59c69351371f669f85e619f1cc
created_at: 2026-11-30T15:08:27.702Z
spec_revision: cf184bfa74153d10466fc5ab16a5d0cfc482ac3f49cd02279c76b8d4e0ff6d15
```

```orbit-job
job_id: 4838ba20a6d8676502a532e390657516
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: beer-abj044
label: Porechop adapter trimming
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/porechop/porechop/0.2.4+galaxy1
submitted_at: 2026-11-30T15:09:21.979Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PG1R5TD3WNWJK0HVDD6TCE
history_id: 11ac94870d0bb33a157e495cde9fc79a
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d8676502a532e390657516","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/porechop/porechop/0.2.4+galaxy1","tool_version":"0.2.4+galaxy1"}]
```

- Porechop submitted with approved proposal `prop-811ndr`; input [uploaded ABJ044 FASTQ](https://usegalaxy.eu/datasets/40160950115d555e36cbc5cc4e9387f1), output format FASTQ, scoring scheme `3,-6,-5,-2` (wrapper default); remaining options left at Galaxy tool defaults. Galaxy returned job [Porechop adapter trimming](https://usegalaxy.eu/jobs/4838ba20a6d8676502a532e390657516/view) and output [trimmed FASTQ](https://usegalaxy.eu/datasets/40160950115d555ecbce8ffa1fc3b0c5), both queued/in progress. Verification pending terminal job state and output inspection.

```orbit-session
id: 01a22cf8-b923-71b1-86cf-6a7db91213d8
started_at: 2026-11-30T15:03:03.716Z
ended_at: 2026-11-30T16:33:36.590Z
notebook: notebook.md
orphaned_active_steps: 0
```
