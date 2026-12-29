# Pasilla RNAi RNA-seq analysis

## Project context

Compare pasilla RNAi-treated Drosophila cultured cells with untreated controls. The user supplied paired-end FASTQ reads for GSM461177 (untreated) and GSM461180 (treated), a BDGP6.32.109 GTF, and featureCounts tables for all seven samples (four untreated, three treated). Process the two raw paired-end samples against dm6, including read QC, cleanup, alignment, and gene-level quantification; perform differential expression using the seven supplied count tables. Destination history: `rbai-bench rnaseq 1796043802736`.

## Plan A: Pasilla RNAi RNA-seq analysis [remote]

Process the paired-end reads for GSM461177 and GSM461180 against dm6 using the supplied GTF, then compare the supplied featureCounts tables for all four untreated and three treated samples. The newly generated counts verify quantification for the two raw-read samples; the seven supplied count tables are the input to differential expression.

### Steps

- [ ] 1. **Import inputs** {#plan-a-step-1} — upload the four FASTQs, supplied GTF, and seven count tables into the requested history; assemble the two FASTQ pairs.
  - Routing: galaxy
  - Tool: Galaxy URL upload and collection tools
  - Verification: confirm all 12 datasets are `ok` with expected datatypes, and the paired collection contains the correct R1/R2 files for each sample.
- [ ] 2. **QC and clean paired reads** {#plan-a-step-2} — run the IWC paired-end RNA-seq processing workflow on GSM461177 and GSM461180.
  - Routing: galaxy
  - Workflow: IWC `rnaseq-pe-main`
  - Verification: confirm per-sample QC reports and trimmed paired reads exist, are `ok`, and contain plausible nonzero read counts.
- [ ] 3. **Align and quantify raw-read samples** {#plan-a-step-3} — use dm6 and the supplied annotation to align reads and generate gene-level counts.
  - Routing: galaxy
  - Workflow: IWC `rnaseq-pe-main`
  - Verification: inspect alignment/quantification outputs and confirm count outputs use the supplied annotation and contain gene-level counts for both samples.
- [ ] 4. **Validate and group the seven supplied count tables** {#plan-a-step-4} — group GSM461179/180/181 as treated and GSM461176/177/178/182 as untreated.
  - Routing: galaxy
  - Tool: Galaxy collection and dataset inspection tools
  - Verification: check sample labels, count-table headers, and gene identifiers; confirm all seven files are present and assigned to the intended condition.
- [ ] 5. **Test for differential expression** {#plan-a-step-5} — run the IWC RNA-seq differential-expression workflow with treated as the changed condition and untreated as reference.
  - Routing: galaxy
  - Workflow: IWC `rnaseq-de`
  - Verification: confirm the DESeq2 results and normalized counts exist; inspect result columns, sample groups, and reported significantly differentially expressed genes/plots.

### Parameters

| Step | Workflow | Parameter | Default | Approved value | Description |
| --- | --- | --- | --- | --- | --- |
| 2–3 | IWC `rnaseq-pe-main` | Reference genome | Required; no fixed default | dm6 | Fly genome for alignment |
| 2–3 | IWC `rnaseq-pe-main` | Gene annotation | Required; no fixed default | Supplied BDGP6.32.109 GTF | Annotation for quantification |
| 2–3 | IWC `rnaseq-pe-main` | Paired FASTQ collection | Required | GSM461177 and GSM461180, each with R1/R2 | The two raw paired-end samples |
| 5 | IWC `rnaseq-de` | Treated count collection | Required | GSM461179, GSM461180, GSM461181 | Three treated replicates |
| 5 | IWC `rnaseq-de` | Untreated count collection | Required | GSM461176, GSM461177, GSM461178, GSM461182 | Four untreated replicates |
| 5 | IWC `rnaseq-de` | Count files have header | Not specified | Yes | FeatureCounts tables are expected to have headers |
| 5 | IWC `rnaseq-de` | Adjusted p-value threshold | 0.05 | 0.05 | Threshold for adjusted significance |
| 5 | IWC `rnaseq-de` | Absolute log2 fold-change threshold | 1.0 | 1.0 | Filter threshold for the significant-gene list |
| 5 | IWC `rnaseq-de` | Gene annotation | Required | Supplied BDGP6.32.109 GTF | Used to annotate differential-expression results |

### Execution record

- Plan structure and parameter values approved by the user on 2026-11-30. Plan recorded. Inspected destination [Galaxy history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a8135c3082d7f5590); it was empty before imports.
- Submitted 12 server-side URL uploads to that history. The Galaxy datasets were returned in `queued` state at submission; upload jobs are recorded below and remain pending. Dataset IDs and corresponding upload jobs:

| Input | Galaxy dataset | Upload job |
| --- | --- | --- |
| GSM461177 R1 | [GSM461177_1.fastqsanger](https://usegalaxy.eu/datasets/40160950115d555e9a2e6557fab74a86) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867652b4f37c1426641aa/view) |
| GSM461177 R2 | [GSM461177_2.fastqsanger](https://usegalaxy.eu/datasets/40160950115d555e14f1ee7ce331e727) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867651a34cf742b61c052/view) |
| GSM461180 R1 | [GSM461180_1.fastqsanger](https://usegalaxy.eu/datasets/40160950115d555ebcdeb1ac6402fdfc) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867653c49abd423f40243/view) |
| GSM461180 R2 | [GSM461180_2.fastqsanger](https://usegalaxy.eu/datasets/40160950115d555e8a6fde4ed2354952) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676551ab2ac6b601259b/view) |
| GTF | [BDGP6.32.109 GTF](https://usegalaxy.eu/datasets/40160950115d555e6e876aa0cff8d9c4) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765f79d47f33b467931/view) |
| GSM461179 treated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555eb54f7b00c765264e) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676506abb43d947bb42f/view) |
| GSM461180 treated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555eec8a1d05866bef87) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676547a490c0f0868b1a/view) |
| GSM461181 treated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555e3619c5589ea81ecd) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765c7530df2f6ca3b87/view) |
| GSM461176 untreated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555e7a3b549ef7c0e786) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867656481ad246f24e23d/view) |
| GSM461177 untreated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555ecaca20a168d64ed8) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867655506a490c13e162b/view) |
| GSM461178 untreated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555eb3143605b18d300d) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867650b9d51347f0eb3c6/view) |
| GSM461182 untreated counts | [count table](https://usegalaxy.eu/datasets/40160950115d555ec693d3c2e36065ee) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867651774ba345b7267aa/view) |

- Follow-up verification for the [GSM461180 R2 upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676551ab2ac6b601259b/view): job state `ok`, exit code 0. The [GSM461180 R2 dataset](https://usegalaxy.eu/datasets/40160950115d555e8a6fde4ed2354952) is `ok`, datatype `fastqsanger`, size 1,662,764,586 bytes (1.7 GB). Galaxy preview shows valid four-line FASTQ records and read identifiers ending `/2`; dataset preview is truncated as expected. This single-file verification does not complete Step 1; remaining inputs are still pending verification.
- Follow-up verification for the [GSM461177 untreated count-table upload job](https://usegalaxy.eu/jobs/4838ba20a6d867655506a490c13e162b/view): job state `ok`, exit code 0. The [GSM461177 untreated featureCounts dataset](https://usegalaxy.eu/datasets/40160950115d555ecaca20a168d64ed8) is `ok`, datatype `tabular`, size 356,806 bytes, with 23,933 data lines and two columns. Preview shows header `Geneid` / `GSM461177_untreat_paired`, followed by FlyBase gene/transposable-element IDs and integer counts.
- Follow-up verification for the [GSM461182 untreated count-table upload job](https://usegalaxy.eu/jobs/4838ba20a6d867651774ba345b7267aa/view): job state `ok`, exit code 0. The [GSM461182 untreated featureCounts dataset](https://usegalaxy.eu/datasets/40160950115d555ec693d3c2e36065ee) is `ok`, datatype `tabular`, size 359,379 bytes, with 23,933 data lines and two columns. Preview shows header `Geneid` / `GSM461182_untreat_single`, followed by FlyBase gene/transposable-element IDs and integer counts. Step 1 remains pending until the other imports are verified and paired collections are assembled.

- Imported the [paired-end RNA-seq processing workflow](https://usegalaxy.eu/published/workflow?id=294bbf05e5f141b0) and [differential-expression workflow](https://usegalaxy.eu/published/workflow?id=0c78518bd4112975) into Galaxy. The version-suffixed paired-end TRS identifier was not found on the first attempt; import succeeded using the base TRS identifier.
- The differential-expression workflow input template reports a legacy runtime-value warning for its Differential Analysis step. Investigate before invoking; do not assume workflow API execution will succeed. The paired-end workflow template also reports legacy runtime-value warnings for StringTie FPKM and both MultiQC branches. The uploaded inputs are still pending and require state/content verification before use.
- Imported workflow templates exposed additional paired-end settings beyond the IWC summary: adapter sequences (optional), additional QC, dm6 reference selector (`dm6full`), strandedness, use of featureCounts, Cufflinks FPKM, optional exclusion GTF, and StringTie FPKM. These exact inputs were not included in the earlier parameter approval; review the complete settings with the user before the workflow invocation proposal.

```orbit-job
job_id: 4838ba20a6d867651a34cf742b61c052
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461177 R2
tool_id: upload1
submitted_at: 2026-11-30T13:08:34.631Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94JP737N9482CFEW5NW8P
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867651a34cf742b61c052","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d8676551ab2ac6b601259b
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461180 R2
tool_id: upload1
submitted_at: 2026-11-30T13:08:35.077Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:43:59.882Z
attempt_id: 01M8P94K45Z6Q7HPR3TDA1PBP5
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676551ab2ac6b601259b","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e8a6fde4ed2354952","ext":"fastqsanger"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676506abb43d947bb42f
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461179 treated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:35.560Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94KK8GMTTWTBSFQVFNAC0
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d8676506abb43d947bb42f","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765c7530df2f6ca3b87
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461181 treated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:36.274Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94M9J3WSEF7HZEX4HNVGK
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765c7530df2f6ca3b87","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d8676547a490c0f0868b1a
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461180 treated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:35.765Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T14:52:45.090Z
attempt_id: 01M8P94KSNF11Z3Q4NFVH8MHFH
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676547a490c0f0868b1a","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eec8a1d05866bef87","ext":"tabular"}]}]
```

```orbit-job
job_id: 4838ba20a6d867650b9d51347f0eb3c6
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461178 untreated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:36.935Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94MY77MBADW7V3HX4A56T
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867650b9d51347f0eb3c6","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867651774ba345b7267aa
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461182 untreated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:37.268Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:49:01.565Z
attempt_id: 01M8P94N8M9P54HETKP7RYBJ7M
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867651774ba345b7267aa","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ec693d3c2e36065ee","ext":"tabular"}]}]
```

```orbit-job
job_id: 4838ba20a6d867653c49abd423f40243
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461180 R1
tool_id: upload1
submitted_at: 2026-11-30T13:08:34.843Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94JWTT5JSTC0NEEFE8XC4
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867653c49abd423f40243","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867656481ad246f24e23d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461176 untreated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:36.498Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94MGJQ6WSDFS772DMMMHT
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867656481ad246f24e23d","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867652b4f37c1426641aa
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461177 R1
tool_id: upload1
submitted_at: 2026-11-30T13:08:33.970Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94J1HKH6C807DESWC64TX
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867652b4f37c1426641aa","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765f79d47f33b467931
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload BDGP6.32.109 GTF
tool_id: upload1
submitted_at: 2026-11-30T13:08:35.333Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P94KC5H4V6FZFH2Y5AHDV9
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765f79d47f33b467931","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867655506a490c13e162b
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: URL upload GSM461177 untreated count table
tool_id: upload1
submitted_at: 2026-11-30T13:08:36.717Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:47:45.559Z
attempt_id: 01M8P94MQDPGNAGX80M8DDXBM2
history_id: 11ac94870d0bb33a8135c3082d7f5590
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867655506a490c13e162b","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ecaca20a168d64ed8","ext":"tabular"}]}]
```

```orbit-session
id: 01a22c8d-d4f6-711d-afb1-8ec9c849d1be
started_at: 2026-11-30T13:04:05.436Z
ended_at: 2026-11-30T14:53:11.697Z
notebook: notebook.md
orphaned_active_steps: 0
```
