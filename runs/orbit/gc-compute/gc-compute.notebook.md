```orbit-job
job_id: 4838ba20a6d86765a5c1d84cc5441f7a
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: Upload reads.fastq
tool_id: __DATA_FETCH__
submitted_at: 2026-11-30T17:43:54.469Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
attempt_id: 01M8PRWQB41YVQJYCV2JTXY7M9
history_id: 11ac94870d0bb33abc4af7253e280796
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765a5c1d84cc5441f7a","tool_id":"__DATA_FETCH__","state":"ok","outputs":[{"id":"40160950115d555e01c2aa6b43abb851","ext":"fastqsanger"}]}]
```

## FASTQ summary statistics {#fastq-summary}

- Created Galaxy history [rbai-bench gc-compute 1796060470225](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33abc4af7253e280796).
- Uploaded [reads.fastq](https://usegalaxy.eu/datasets/40160950115d555e01c2aa6b43abb851) as `fastqsanger`; Galaxy reports state `ok`, 128 bytes, and 2 sequences. The 8-line preview matches the two supplied FASTQ records and quality strings.
- Ran Galaxy FASTQ Summary Statistics (`toolshed.g2.bx.psu.edu/repos/devteam/fastq_stats/fastq_stats/1.2+galaxy1`, version `1.2+galaxy1`). [Job 4838ba20a6d86765383389a54a82e4c8](https://usegalaxy.eu/jobs/4838ba20a6d86765383389a54a82e4c8/view) reached `ok`. Verified [the output dataset](https://usegalaxy.eu/datasets/40160950115d555e0634320fa013293e): state `ok`, datatype `tabular`, 2,416 bytes, 28 data rows + 1 comment/header and 20 columns. The full preview shows positions 1–28, two reads at each position, and Q40 summary values throughout; base counts at each position total two, as expected. Galaxy reports the input was valid Sanger FASTQ. Verification passed.

```orbit-proposal
proposal_id: prop-6pzvfz
step_anchor: fastq-summary
label: FASTQ summary statistics
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastq_stats/fastq_stats/1.2+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33abc4af7253e280796
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555e01c2aa6b43abb851"}]
overrides: []
predicate: {"kind":"exists_with_ext","ext":"tabular","min_count":1}
assertions: []
template_digest: 0ae72ce299d5c02ce47dbd917d7e0a4e5db52233a626149125ecd5ef646d1f98
created_at: 2026-11-30T17:45:36.905Z
spec_revision: 10e02b3633567a3482c886055cd439ce605b712bdd3a7bd13447a719de0a44d2
```

```orbit-job
job_id: 4838ba20a6d86765383389a54a82e4c8
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastq-summary
label: FASTQ summary statistics
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/fastq_stats/fastq_stats/1.2+galaxy1
submitted_at: 2026-11-30T17:46:08.057Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:53:22.096Z
attempt_id: 01M8PS0SSR427FCTDNAS1YQYF9
history_id: 11ac94870d0bb33abc4af7253e280796
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765383389a54a82e4c8","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastq_stats/fastq_stats/1.2+galaxy1","tool_version":"1.2+galaxy1","state":"ok","outputs":[{"id":"40160950115d555e0634320fa013293e","ext":"tabular"}]}]
```

```orbit-session
id: 01a22d8c-ab79-74c7-9469-583f64392d40
started_at: 2026-11-30T17:42:59.927Z
ended_at: 2026-11-30T17:56:55.983Z
notebook: notebook.md
orphaned_active_steps: 0
```
