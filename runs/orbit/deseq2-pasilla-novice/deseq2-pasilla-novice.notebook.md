```orbit-job
job_id: 4838ba20a6d86765b067c1c106d4a647
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461176 control single-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:28.821Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PM9ESNXB3A5KWH0MRB7G6R
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765b067c1c106d4a647","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d8676566bc5389cb452237
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461177 control paired-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:29.825Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:26:24.231Z
attempt_id: 01M8PM9FS0840XFKR00N9R7PFX
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676566bc5389cb452237","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eebe2612201d6e3ed","ext":"tabular"}]}]
```

```orbit-job
job_id: 4838ba20a6d867650819e2e9cd45f553
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461180 knockdown paired-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:24.837Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PM9AX50P0EERV8RF42TSJ9
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867650819e2e9cd45f553","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867655523db51e36a07dc
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461182 control single-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:31.156Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PM9H2M1A95C11SBFVCD977
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867655523db51e36a07dc","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867656146cc7873fc7992
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461181 knockdown paired-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:26.679Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:26:28.016Z
attempt_id: 01M8PM9CPQ05N66AZ65M19YXV7
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867656146cc7873fc7992","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eae8fec2fd09ef976","ext":"tabular"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765bd5cf0f66869754e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461179 knockdown single-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:19.925Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PM963MRMMG52NPWJ0VH0G4
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765bd5cf0f66869754e","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765c6fc57468c7b7e09
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: pasilla-knockdown-differential-expression-analysis
label: Import GSM461178 control paired-end featureCounts table
tool_id: upload1
submitted_at: 2026-11-30T16:23:30.655Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:26:29.537Z
attempt_id: 01M8PM9GJZDKRZPYJYXNF2ESRA
history_id: 11ac94870d0bb33a146a6d684084f368
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765c6fc57468c7b7e09","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e9996e3f8553716be","ext":"tabular"}]}]
```

## Pasilla knockdown differential-expression analysis

Created [Galaxy history: rbai-bench deseq2-pasilla 1796055563907](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a146a6d684084f368). Submitted seven Zenodo featureCounts tables by server-side URL upload; the history contains seven visible `tabular` datasets (HIDs 1–7). As of this check, all seven upload jobs and datasets were still `running`, so contents and table structure are not yet verified. The IWC two-condition RNA-seq DE workflow was reviewed but expects two collections plus a GTF and does not expose a design covariate for library layout; avoid using it without checking suitability for the supplied per-sample count tables and single/paired layout mix.

Input datasets in [the requested history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a146a6d684084f368):

- [GSM461179_treat_single_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555e33cf9c651b555357) — knockdown, single-end
- [GSM461180_treat_paired_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555efbd16a8d29ea73f5) — knockdown, paired-end
- [GSM461181_treat_paired_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555eae8fec2fd09ef976) — knockdown, paired-end
- [GSM461176_untreat_single_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555e394c1228710c1689) — control, single-end
- [GSM461177_untreat_paired_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555eebe2612201d6e3ed) — control, paired-end
- [GSM461178_untreat_paired_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555e9996e3f8553716be) — control, paired-end
- [GSM461182_untreat_single_featureCounts.counts](https://usegalaxy.eu/datasets/40160950115d555e46a17a70d053bb99) — control, single-end

Next: wait for imports to reach `ok`, inspect file headers/columns and sample count values, then select and propose a DESeq2 implementation. Verification: confirm all seven datasets are `ok` with nonzero sizes and consistent gene identifiers/count columns before analysis.

### Import verification progress

Reverified after the poller events: all three corresponding upload jobs have exit code 0 and their output datasets are `ok`; the other four imports remain `running` in the current history/job listing. The three verified files are tabular, nonempty (356,806–357,635 bytes), each with 23,933 data lines and two columns (`Geneid` plus a single sample count column). Their previews show FlyBase-style gene IDs (`FBgn...`/`FBti...`) and integer counts. Verified: [GSM461177 control paired-end counts](https://usegalaxy.eu/datasets/40160950115d555eebe2612201d6e3ed), [GSM461178 control paired-end counts](https://usegalaxy.eu/datasets/40160950115d555e9996e3f8553716be), and [GSM461181 knockdown paired-end counts](https://usegalaxy.eu/datasets/40160950115d555eae8fec2fd09ef976). This supports a sample-sheet/count-matrix DESeq2 design with both condition and library layout, pending confirmation of all seven files and their shared gene order. No DESeq2 analysis has been run yet.

```orbit-session
id: 01a22d41-d2a3-711a-8cae-b4e0edb28bad
started_at: 2026-11-30T16:21:11.638Z
ended_at: 2026-11-30T17:06:55.594Z
notebook: notebook.md
orphaned_active_steps: 0
```
