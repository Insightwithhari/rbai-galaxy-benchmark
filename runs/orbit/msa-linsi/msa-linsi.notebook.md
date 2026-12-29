```orbit-job
job_id: 4838ba20a6d8676587f9f570ecbe1511
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: Upload p53.fasta
tool_id: __DATA_FETCH__
submitted_at: 2026-11-30T17:41:43.346Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
attempt_id: 01M8PRRQ9H2EZHGFVERQN5FWF9
history_id: 11ac94870d0bb33a071991bfde5a1fdb
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676587f9f570ecbe1511","tool_id":"__DATA_FETCH__","state":"ok","outputs":[{"id":"40160950115d555e34e87ea736c5256f","ext":"fasta"}]}]
```

## p53 MAFFT alignment

Created the [Galaxy history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a071991bfde5a1fdb) **rbai-bench msa-linsi 1796060369081**. Uploaded `p53.fasta` as [FASTA dataset](https://usegalaxy.eu/datasets/40160950115d555e34e87ea736c5256f); upload job [4838ba20a6d8676587f9f570ecbe1511](https://usegalaxy.eu/jobs/4838ba20a6d8676587f9f570ecbe1511/view) completed with Galaxy state `ok`. Verification: dataset state `ok`, datatype `fasta`, 3 sequences and 6 data lines; preview matches the supplied human, mouse, and zebrafish records.

- [x] Run MAFFT L-INS-i {#p53-mafft} — protein multiple sequence alignment
  - Routing: galaxy
  - Tool: [MAFFT `toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.526+galaxy2`](https://usegalaxy.eu/tool_runner?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Frnateam%2Fmafft%2Frbc_mafft%2F7.526%2Bgalaxy2), version 7.526+galaxy2; algorithm `mafft-linsi` (L-INS-i), protein mode `--amino`.
  - Run: [Galaxy job 4838ba20a6d867658221780170d03c92](https://usegalaxy.eu/jobs/4838ba20a6d867658221780170d03c92/view), submitted under approved proposal `prop-j2r4jh`.
  - Verification: job reached Galaxy state `ok` with exit code 0; Galaxy executed `mafft-linsi --amino --bl 62`. The [alignment output](https://usegalaxy.eu/datasets/40160950115d555e44223fde86018557) is an `ok` FASTA (606 bytes) with 3 sequences and 15 data lines. Preview confirms the `p53_human`, `p53_mouse`, and `p53_zfish` records are all present and contain alignment gaps.

```orbit-proposal
proposal_id: prop-j2r4jh
step_anchor: p53-mafft
label: MAFFT L-INS-i protein alignment
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.526+galaxy2","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a071991bfde5a1fdb
inputs: [{"slot":"input|batches_0|inputs","src":"hda","id":"40160950115d555e34e87ea736c5256f"}]
overrides: [{"param":"flavour|type","value":"mafft-linsi","rationale":"Selects the specifically requested MAFFT L-INS-i algorithm."},{"param":"datatype_selection|datatype","value":"--amino","rationale":"The supplied p53 sequences are protein amino-acid sequences."}]
predicate: {"kind":"exists_with_ext","ext":"fasta","min_count":1}
assertions: []
template_digest: 9b0cef289b44c40a6d0b5631d88f1d2b69b8d675bd746c6b0862cedd60228ccf
created_at: 2026-11-30T17:45:51.389Z
spec_revision: c3104a5fb2a47cd98a60dbc151cb5582369145ab4b4d395b3d3e137c1f4c55f8
```

```orbit-job
job_id: 4838ba20a6d867658221780170d03c92
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: p53-mafft
label: MAFFT L-INS-i protein alignment
tool_id: toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.526+galaxy2
submitted_at: 2026-11-30T17:46:31.128Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:47:06.859Z
attempt_id: 01M8PS1GARZNNFTK3KRM1FHKGB
history_id: 11ac94870d0bb33a071991bfde5a1fdb
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867658221780170d03c92","tool_id":"toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.526+galaxy2","tool_version":"7.526+galaxy2","state":"ok","outputs":[{"id":"40160950115d555e44223fde86018557","ext":"fasta"}]}]
```

```orbit-session
id: 01a22d8a-b621-77ba-bad2-a30fc3007987
started_at: 2026-11-30T17:40:34.985Z
ended_at: 2026-11-30T17:48:14.445Z
notebook: notebook.md
orphaned_active_steps: 0
```
