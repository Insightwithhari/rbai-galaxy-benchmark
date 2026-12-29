```orbit-job
job_id: 4838ba20a6d86765d8e76a5a81beaa7c
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: Upload variants.vcf
tool_id: __DATA_FETCH__
submitted_at: 2026-11-30T17:44:18.131Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
attempt_id: 01M8PRXEEKB8FJJKE0SQ7DN59F
history_id: 11ac94870d0bb33a49d5f27b40c70933
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765d8e76a5a81beaa7c","tool_id":"__DATA_FETCH__","state":"ok","outputs":[{"id":"40160950115d555e6f2e6750576387f9","ext":"vcf"}]}]
```

## Variant filter

History: [rbai-bench variant-call 1796060454119](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a49d5f27b40c70933). Uploaded `variants.vcf` as [VCF input](https://usegalaxy.eu/datasets/40160950115d555e6f2e6750576387f9) (HDA `40160950115d555e6f2e6750576387f9`). Verification: Galaxy reports state `ok`, datatype `vcf`, size 145 bytes; preview shows the three supplied chr1 records at positions 100, 200, and 300.

- [x] 1. **Filter variants by QUAL** {#variant-filter} — use bcftools filter with `QUAL>=30`; expected retained positions are 100 and 200.
  - Routing: galaxy
  - Tool: bcftools_filter
  - Verification: the [bcftools filter job](https://usegalaxy.eu/jobs/4838ba20d0bb33a49d5f27b40c709d0/view) completed `ok`. The [filtered VCF](https://usegalaxy.eu/datasets/40160950115d555e3f4cea31a1a9d417) exists in the history with state `ok`, datatype `vcf`, size 353 bytes, and metadata for 2 variant records plus 6 header/comment lines. Preview confirms chr1:100 (QUAL 50) and chr1:200 (QUAL 30) remain, and chr1:300 is excluded. The output notes that INFO `DP` was not defined in the input header; its values remain visible in the records.
  - Execution: approved proposal `prop-hcm4nq`; bcftools filter 1.24+galaxy2 applied `QUAL>=30` and emitted VCF output.

```orbit-proposal
proposal_id: prop-hcm4nq
step_anchor: variant-filter
label: Filter variants by QUAL
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/bcftools_filter/bcftools_filter/1.24+galaxy2","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a49d5f27b40c70933
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555e6f2e6750576387f9"}]
overrides: [{"param":"sec_restrict|include","value":"QUAL>=30","rationale":"Keep variants with QUAL 30 or higher; based on the supplied records this should retain positions 100 and 200 and exclude position 300."},{"param":"output_type","value":"v","rationale":"Write the filtered result as a VCF for straightforward inspection and reuse."}]
predicate: {"kind":"exists_with_ext","ext":"vcf","min_count":1}
assertions: []
template_digest: 338a4e38f257325082234286eebfee208b43f5190a90a920d877f12ef8c52a2b
created_at: 2026-11-30T17:45:43.017Z
spec_revision: d3c1fac2ccbcf7e434f6447fc0c4774542891e47788ee4e5329b4914bc09ccab
```

```orbit-job
job_id: 4838ba20a6d86765186888d2bcf501d0
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: variant-filter
label: "bcftools filter QUAL>=30"
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/bcftools_filter/bcftools_filter/1.24+galaxy2
submitted_at: 2026-11-30T17:46:30.079Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:47:00.483Z
attempt_id: 01M8PS1F9Y5CSW3G6E19T7NXE8
history_id: 11ac94870d0bb33a49d5f27b40c70933
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765186888d2bcf501d0","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/bcftools_filter/bcftools_filter/1.24+galaxy2","tool_version":"1.24+galaxy2","state":"ok","outputs":[{"id":"40160950115d555e3f4cea31a1a9d417","ext":"vcf"}]}]
```

```orbit-session
id: 01a22d8c-3fc4-7379-9d79-c8b7799011ba
started_at: 2026-11-30T17:42:12.292Z
ended_at: 2026-11-30T17:50:50.605Z
notebook: notebook.md
orphaned_active_steps: 0
```
