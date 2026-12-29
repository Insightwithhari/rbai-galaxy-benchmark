```orbit-job
job_id: 4838ba20a6d86765054f272cd6b76044
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: Upload reads.fastq
tool_id: __DATA_FETCH__
submitted_at: 2026-11-30T17:43:02.658Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
attempt_id: 01M8PRV4R2XJ6J578XN6QP0YWB
history_id: 11ac94870d0bb33a9aaa2e9336dfa983
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765054f272cd6b76044","tool_id":"__DATA_FETCH__","state":"ok","outputs":[{"id":"40160950115d555e275a6452e98e1f24","ext":"fastqsanger"}]}]
```

### FastQC on uploaded reads {#fastqc-run}

Created [Galaxy history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a9aaa2e9336dfa983) `rbai-bench fastqc-params 1796060375551`. Uploaded the supplied two-read FASTQ as [reads.fastq](https://usegalaxy.eu/datasets/40160950115d555e275a6452e98e1f24); history inspection confirms datatype `fastqsanger` and state `ok`.

- [x] Run FastQC with k-mer length 9 and `nogroup` enabled.
  - Verification: [FastQC job](https://usegalaxy.eu/jobs/4838ba20a6d86765e78bb432ac1b856f/view) finished `ok` (exit code 0). Job details confirm exact submitted parameters `kmers=9` and `nogroup=true` (command line `--nogroup --kmers 9`). The [HTML report](https://usegalaxy.eu/datasets/40160950115d555e098050400f5f1300) is `ok`, `html`, 527,862 bytes; its preview parses as a FastQC report. The [raw-data output](https://usegalaxy.eu/datasets/40160950115d555e374c100a3ca29330) is `ok`, `txt`, 3,933 bytes (250 lines); its preview identifies FastQC 0.12.1, Basic Statistics pass, 2 sequences, 56 bp total, length 28, and 42% GC. Both expected outputs exist and are non-empty.

```orbit-proposal
proposal_id: prop-km4w1z
step_anchor: fastqc-run
label: FastQC — k-mer length 9, nogroup enabled
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a9aaa2e9336dfa983
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555e275a6452e98e1f24"}]
overrides: [{"param":"kmers","value":9,"rationale":"User requested FastQC k-mer length 9."},{"param":"nogroup","value":true,"rationale":"User requested the nogroup option enabled."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: af4cbef571979ae3392fccda87a497aab1f217934f745b1373c7dd527b44967e
created_at: 2026-11-30T17:44:38.799Z
spec_revision: 5f141216339adfa8b2a1ef72b3b3c9fca80971041f74b8fcb6f00f1ef242d45e
```

```orbit-job
job_id: 4838ba20a6d86765e78bb432ac1b856f
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastqc-run
label: "FastQC — k-mer length 9, nogroup enabled"
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1
submitted_at: 2026-11-30T17:45:00.900Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:55:27.935Z
attempt_id: 01M8PRYR74AZT4C7W0RDSS763S
history_id: 11ac94870d0bb33a9aaa2e9336dfa983
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765e78bb432ac1b856f","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","tool_version":"0.74+galaxy1","state":"ok","outputs":[{"id":"40160950115d555e098050400f5f1300","ext":"html"},{"id":"40160950115d555e374c100a3ca29330","ext":"txt"}]}]
```

```orbit-session
id: 01a22d8b-0936-75b8-81e6-e351c0a5ec1e
started_at: 2026-11-30T17:40:52.650Z
ended_at: 2026-11-30T17:58:22.847Z
notebook: notebook.md
orphaned_active_steps: 0
```
