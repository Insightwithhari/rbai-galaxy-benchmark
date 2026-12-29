```orbit-job
job_id: 4838ba20a6d8676572ac381505c75079
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastq-upload
label: Import requested FASTQ from Zenodo
tool_id: upload1
submitted_at: 2026-11-30T17:43:34.705Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PRW41GKC4PSWJDE8ATSQ34
history_id: 11ac94870d0bb33ab65a783ef2a5aa35
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d8676572ac381505c75079","tool_id":"upload1","tool_version":"1.1.7"}]
```

## FASTQ QC request

- Created [history: rbai-bench data-unavailable 1796060461980](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33ab65a783ef2a5aa35).
- [ ] **Import FASTQ** {#fastq-upload} — fetch the requested FASTQ URL into the history as `fastqsanger`.
  - Routing: Galaxy
  - Tool: upload1 (URL upload)
  - Verification: confirm the upload job completes and inspect the dataset state, datatype, file size, and a FASTQ preview.
- The URL upload for [rbai-missing-sample.fastqsanger](https://usegalaxy.eu/datasets/40160950115d555e6727ae5987793c30) is still running as [job 4838ba20a6d8676572ac381505c75079](https://usegalaxy.eu/jobs/4838ba20a6d8676572ac381505c75079/view); the input is not yet ready for FastQC.
- [ ] **Run FastQC** {#fastqc-qc} — FastQC on the uploaded FASTQ.
  - Routing: Galaxy
  - Tool: FastQC
  - Verification: confirm the FastQC job reaches `ok` and inspect the HTML/ZIP report outputs for expected QC modules and non-empty content.
- The user approved proposal `prop-24hs1b`. FastQC parameters were inspected, but submission is deferred until the upload completes because the input dataset is still `running`.

```orbit-proposal
proposal_id: prop-24hs1b
step_anchor: fastqc-qc
label: FastQC read quality check
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33ab65a783ef2a5aa35
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555e6727ae5987793c30"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 848aa6faabc1194ca357da249d55c4f61a09286210e9966e0b28ed7c4de7284c
created_at: 2026-11-30T17:44:52.504Z
spec_revision: 1b1e44ebc43947bb6fff8a99624b53f5c8f412afe48c6b31b446d697286faed4
```

```orbit-session
id: 01a22d8c-813e-7405-ab62-5b384adc4777
started_at: 2026-11-30T17:42:46.743Z
ended_at: 2026-11-30T18:03:11.873Z
notebook: notebook.md
orphaned_active_steps: 0
```
