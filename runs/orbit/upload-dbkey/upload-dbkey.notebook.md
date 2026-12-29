```orbit-job
job_id: 4838ba20a6d86765906815f820ef7887
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: upload-bed-hg38
label: Upload BED file as hg38
tool_id: upload1
submitted_at: 2026-11-30T17:45:16.728Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:46:51.340Z
attempt_id: 01M8PRZ7NQM6PKSVKD8PA726WW
history_id: 11ac94870d0bb33ae31cc5359a5f70b4
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765906815f820ef7887","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e2b5af6cd7f0aa361","ext":"bed","dbkey":"hg38"}]}]
```

### Upload BED file to hg38 history {#upload-bed-hg38}

- [x] Upload `1.bed` from the Galaxy test-data URL to history **rbai-bench dbkey 1796060574588** (`11ac94870d0bb33ae31cc5359a5f70b4`), explicitly as BED with genome build `hg38`.
  - Galaxy job: [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765906815f820ef7887/view) (`4838ba20a6d86765906815f820ef7887`); output dataset: [1.bed](https://usegalaxy.eu/datasets/40160950115d555e2b5af6cd7f0aa361) (`40160950115d555e2b5af6cd7f0aa361`).
  - Verification (2026-11-30): job completed `ok`; dataset state `ok`, datatype BED (`galaxy.datatypes.interval.Bed`, `bed`), genome build `hg38` (`metadata_dbkey: hg38`), size 4,202 bytes, and 65 data lines across 6 columns. Preview shows plausible tab-separated genomic intervals (e.g. `chr1`, numeric start/end, name, score, strand); content is non-empty.

```orbit-session
id: 01a22d8e-172a-7543-a9d3-d20b123016a2
started_at: 2026-11-30T17:44:33.759Z
ended_at: 2026-11-30T17:50:00.342Z
notebook: notebook.md
orphaned_active_steps: 0
```
