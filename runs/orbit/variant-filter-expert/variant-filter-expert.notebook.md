# Project log

## Ad hoc: Filter variants by QUAL

- [x] Filter `variants.vcf` in the [rbai-bench variant-filter history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a9d38bafa5463bc31) with bcftools filter, keeping records where `QUAL>=30` and producing uncompressed VCF. {#ad-hoc-bcftools-filter}
  - Verification: the [output VCF](https://usegalaxy.eu/datasets/40160950115d555e44602f4a2bee9f09) is `ok`, datatype `vcf`, 353 bytes, with 2 data rows and 6 header/comment lines. Its preview shows valid VCF header/columns and two records with QUAL 50 and 30; the embedded command confirms `--include QUAL>=30 --output-type v`. Galaxy notes that INFO `DP` at chr1:100 is absent from the header and was assumed to be String; this warning did not prevent output generation or parsing.

```orbit-proposal
proposal_id: prop-55b645
step_anchor: ad-hoc-bcftools-filter
label: Filter variants by QUAL >= 30
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/bcftools_filter/bcftools_filter/1.24+galaxy2","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a9d38bafa5463bc31
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555eb6683f6f743057ee"}]
overrides: [{"param":"sec_restrict|include","value":"QUAL>=30","rationale":"Retain records whose QUAL is at least 30, as requested."},{"param":"output_type","value":"v","rationale":"Select uncompressed VCF output, as requested."}]
predicate: {"kind":"exists_with_ext","ext":"vcf","min_count":1}
assertions: []
template_digest: 9a084ffab776e27574032827c35e5bb98f8a534970a1e3d0cae4b73947afe059
created_at: 2026-11-30T17:46:56.989Z
spec_revision: f96c9a788cfcec749229be699b56fed997fdd480eadfeca0be27f2429254b2c0
```

```orbit-job
job_id: 4838ba20a6d86765dea63ba155c3346c
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: ad-hoc-bcftools-filter
label: "Filter variants by QUAL >= 30"
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/bcftools_filter/bcftools_filter/1.24+galaxy2
submitted_at: 2026-11-30T17:47:27.106Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:55:11.724Z
attempt_id: 01M8PS3701A7TEZBQFMZ1PHSA6
history_id: 11ac94870d0bb33a9d38bafa5463bc31
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765dea63ba155c3346c","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/bcftools_filter/bcftools_filter/1.24+galaxy2","tool_version":"1.24+galaxy2","state":"ok","outputs":[{"id":"40160950115d555e44602f4a2bee9f09","ext":"vcf"}]}]
```

Submitted the approved run with `QUAL>=30` and output type `v` (uncompressed VCF). The [Galaxy job](https://usegalaxy.eu/jobs/4838ba20a6d86765dea63ba155c3346c/view) completed with state `ok`; the [output VCF](https://usegalaxy.eu/datasets/40160950115d555e44602f4a2bee9f09) was inspected and verified as described above.

```orbit-session
id: 01a22d8e-9795-7214-ba58-99aa1cecd779
started_at: 2026-11-30T17:45:00.839Z
ended_at: 2026-11-30T17:57:42.231Z
notebook: notebook.md
orphaned_active_steps: 0
```
