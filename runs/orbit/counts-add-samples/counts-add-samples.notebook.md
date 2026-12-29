# Mouse Mammary Basal-Cell RNA-seq

## Context

Analyze twelve single-end RNA-seq samples from basal and luminal mammary cells of virgin, pregnant, and lactating mice. The user states each FASTQ contains only the first 1,000 reads, so this is intended as a fast pipeline check, not a robust biological expression comparison. Final requested output: one gene-count table with one column per sample. Destination history: [rbai-bench counts-add-samples 1796043665917](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a774ac0cd0a2e5b7c).

Samples supplied:

| Sample | Group | Source |
|---|---|---|
| MCL1-DL | basallactate | https://zenodo.org/record/4249555/files/SRR1552455.fastq.gz |
| MCL1-DK | basallactate | https://zenodo.org/record/4249555/files/SRR1552454.fastq.gz |
| MCL1-DJ | basalpregnant | https://zenodo.org/record/4249555/files/SRR1552453.fastq.gz |
| MCL1-DI | basalpregnant | https://zenodo.org/record/4249555/files/SRR1552452.fastq.gz |
| MCL1-DH | basalvirgin | https://zenodo.org/record/4249555/files/SRR1552451.fastq.gz |
| MCL1-DG | basalvirgin | https://zenodo.org/record/4249555/files/SRR1552450.fastq.gz |
| MCL1-LF | luminallactate | https://zenodo.org/record/4249555/files/SRR1552449.fastq.gz |
| MCL1-LE | luminallactate | https://zenodo.org/record/4249555/files/SRR1552448.fastq.gz |
| MCL1-LD | luminalpregnant | https://zenodo.org/record/4249555/files/SRR1552447.fastq.gz |
| MCL1-LC | luminalpregnant | https://zenodo.org/record/4249555/files/SRR1552446.fastq.gz |
| MCL1-LB | luminalvirgin | https://zenodo.org/record/4249555/files/SRR1552445.fastq.gz |
| MCL1-LA | luminalvirgin | https://zenodo.org/record/4249555/files/SRR1552444.fastq.gz |

## Plan A: Mouse Mammary Basal-Cell RNA-seq Counts [remote]

Process the twelve supplied single-end FASTQ samples in the requested Galaxy history. Output: per-sample QC, cleaned reads, mm10 alignments, and one gene-count table with all twelve samples as columns. This is not a differential-expression analysis.

### Steps

- [ ] 1. **Import the twelve FASTQ samples** {#plan-a-step-1} — Fetch each supplied URL into the requested history, retaining its sample name and group; build a list collection for the workflow input.
  - Routing: galaxy
  - Tool: Galaxy URL upload; Galaxy collection-build tool
  - Verification: confirm all twelve imported datasets have the expected sample labels, FASTQ datatype, successful states, and readable FASTQ previews; confirm the list collection contains exactly these twelve datasets with matching identifiers.
- [ ] 2. **QC, clean, align, and count** {#plan-a-step-2} — Run the imported IWC single-end RNA-seq workflow on all twelve samples with mm10 and matching annotation, then obtain a single count table with one column per sample.
  - Routing: galaxy
  - Workflow: [RNA-Seq Analysis: Single-End Read Processing and Quantification](https://usegalaxy.eu/published/workflow?id=04b1159681db792e)
  - Verification: confirm invocation and jobs reach terminal success; inspect QC reports and alignment outputs; verify the final count table is readable, contains gene identifiers and exactly twelve sample columns with the expected names.

### Approved parameters

Plan structure and these parameter values were approved in chat on 2026-11-30.

| Parameter | Default | Approved value | Rationale |
|---|---|---|---|
| FASTQ collection | Required; no default | Twelve supplied reads in a list collection | Workflow requires a list of single-end FASTQs. |
| Forward adapter | Optional; blank auto-detects | Blank / fastp auto-detect | No adapter sequence provided. |
| Generate additional QC reports | Required; no preset shown | Yes | User requested read quality checks. |
| Reference genome | Required; no default | mm10 Full (`mm10full`) | Matches requested mm10 genome. |
| GTF annotation | Required; no default | GENCODE M25 mouse annotation for GRCm38/mm10 | Annotation should match the selected reference. |
| Strandedness | Required; no default | Unstranded | Library protocol was not specified; use conservative unstranded counting. |
| Use featureCounts for count tables | Required; no preset shown | Yes | Produces requested gene-level counts. |
| Compute Cufflinks FPKM | Required; no preset shown | No | FPKM is outside requested scope. |
| GTF regions to exclude for Cufflinks | Optional; blank | Omit | Not needed when Cufflinks FPKM is disabled. |
| Compute StringTie FPKM | Required; no preset shown | No | StringTie expression estimates are outside requested scope. |
| URL-upload destination | — | Requested history above | Keep all inputs and outputs together. |
| URL-upload datatype | Auto-detect | Auto-detect; verify FASTQ recognition | Uploaded files are `.fastq.gz`. |
| URL-upload dbkey | Unspecified | `?` | Input reads are unaligned; reference is set in workflow. |
| Dataset labels | Inferred from URL | Sample ID + group label | Preserve supplied sample/group mapping. |

### Workflow compatibility note

The Galaxy workflow input template reported legacy runtime-valued parameters in three internal steps (StringTie and MultiQC), warning that API invocation may not run cleanly. If the invocation fails, inspect the failure and do not treat submission as success. The 1,000-read subsets are suitable for pipeline testing only and may yield sparse, non-representative counts.

### Execution log

Plan approved and parameter values approved on 2026-11-30. The workflow was imported to Galaxy as [RNA-Seq Analysis: Single-End Read Processing and Quantification](https://usegalaxy.eu/published/workflow?id=04b1159681db792e).

Server-side URL imports were submitted to the requested [Galaxy history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a774ac0cd0a2e5b7c). The MCL1-DL basal FASTQ upload finished successfully: [dataset details](https://usegalaxy.eu/datasets/40160950115d555e37e2fc3abb64c746) show state `ok`, `fastqsanger.gz`, 87,406 bytes, 1,000 sequences, and a readable FASTQ preview with matching sequence/quality records. After the poller reported completion for [MCL1-DI upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765e6a8169aee3b179b/view), its [dataset details](https://usegalaxy.eu/datasets/40160950115d555e35ce532303521a69) confirmed state `ok`, `fastqsanger.gz`, 87,522 bytes, 1,000 sequences, and a readable preview with matching sequence/quality records. The GENCODE M25 annotation URL import also completed successfully: [dataset details](https://usegalaxy.eu/datasets/40160950115d555e77c05369a9413522) show state `ok`, datatype `gtf.gz` / GTF, 28,542,432 bytes, approximately 60.8K lines and 9 columns, with dbkey `mm10`. Its preview identifies GRCm38 version M25 (Ensembl 100) and contains valid `chr1` gene, transcript, and exon records. MCL1-DL, MCL1-DI, and the annotation are verified; plan step 1 remains pending until the remaining ten FASTQs and the twelve-element list collection are verified.

| Sample / file | Dataset | Upload job |
|---|---|---|
| MCL1-DL (basallactate) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e37e2fc3abb64c746) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867651de01edeec8c4c41/view) |
| MCL1-DK (basallactate) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e161eff68719a8ee1) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867654f3c4f696bcffb87/view) |
| MCL1-DJ (basalpregnant) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e1a6213ea3c080b1a) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867653f974958aab8531e/view) |
| MCL1-DI (basalpregnant) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e35ce532303521a69) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765e6a8169aee3b179b) |
| MCL1-DH (basalvirgin) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e1d8a8c19342011d3) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765ad52d3625984a070/view) |
| MCL1-DG (basalvirgin) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e681f1c4c18f28593) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765c5e5c461eccdfd94/view) |
| GENCODE M25 annotation | [GTF dataset](https://usegalaxy.eu/datasets/40160950115d555e77c05369a9413522) | [annotation upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765a9472a0b8c9f97a1/view) |

The user subsequently added six luminal-cell samples and requested one count table spanning all twelve samples. Luminal FASTQ URL imports were submitted to the same history with the approved upload settings; their submission responses returned queued datasets and new upload jobs. The latest check found MCL1-DL ready and verified, the other basal imports and GENCODE annotation still running, and the luminal imports queued.

| Sample / file | Dataset | Upload job |
|---|---|---|
| MCL1-LF (luminallactate) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555eddd025fd091b0ec2) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765d9f433c32b055e0f/view) |
| MCL1-LE (luminallactate) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e712ca87f0e5583b5) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765ded32d8f044ab83e/view) |
| MCL1-LD (luminalpregnant) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e285693a89356aa15) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765d19f2942968dd437/view) |
| MCL1-LC (luminalpregnant) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e5073b6ddf7622a7b) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676585f2ee47cb936e19/view) |
| MCL1-LB (luminalvirgin) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555e70e6c942540cacc8) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867659fb0a2892e00b6b8/view) |
| MCL1-LA (luminalvirgin) | [FASTQ dataset](https://usegalaxy.eu/datasets/40160950115d555ee0b567ab135848c3) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867658613fdadd317eb68/view) |

Verification evidence so far is limited to MCL1-DL as described above; plan step 1 remains pending. Next: verify all twelve FASTQs and the GTF after their upload jobs finish; then propose the Galaxy list-build operation and await its required run approval before creating the collection. Run the workflow on the complete twelve-sample collection and verify the final matrix has one column per sample.

```orbit-job
job_id: 4838ba20a6d867651de01edeec8c4c41
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-DL (basallactate)"
tool_id: upload1
submitted_at: 2026-11-30T13:06:04.360Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:10:49.428Z
attempt_id: 01M8P8ZZY7WBX12AT8D51K99JK
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867651de01edeec8c4c41","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e37e2fc3abb64c746","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765ad52d3625984a070
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-DH (basalvirgin)"
tool_id: upload1
submitted_at: 2026-11-30T13:06:06.150Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P901P6G4BGSDRDXQAW220E
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765ad52d3625984a070","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765e6a8169aee3b179b
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-DI (basalpregnant)"
tool_id: upload1
submitted_at: 2026-11-30T13:06:05.911Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:15:35.219Z
attempt_id: 01M8P901EQBYE3TCKB02A2ZAFB
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765e6a8169aee3b179b","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e35ce532303521a69","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765c5e5c461eccdfd94
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-DG (basalvirgin)"
tool_id: upload1
submitted_at: 2026-11-30T13:06:06.379Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P901XB1RHAN4CV9HXH8Z81
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765c5e5c461eccdfd94","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867653f974958aab8531e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-DJ (basalpregnant)"
tool_id: upload1
submitted_at: 2026-11-30T13:06:05.295Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P900VFGCY3DS7ST6QWYPZE
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867653f974958aab8531e","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d867654f3c4f696bcffb87
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-DK (basallactate)"
tool_id: upload1
submitted_at: 2026-11-30T13:06:05.038Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P900KDYT4GBJ9QR64GXB0D
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867654f3c4f696bcffb87","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765a9472a0b8c9f97a1
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-2
label: Import GENCODE M25 mouse annotation
tool_id: upload1
submitted_at: 2026-11-30T13:06:28.357Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:16:21.372Z
attempt_id: 01M8P90QC5W2E89EP07DRZMS34
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765a9472a0b8c9f97a1","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e77c05369a9413522","ext":"gtf.gz","dbkey":"mm10"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765ded32d8f044ab83e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-LE (luminallactate)"
tool_id: upload1
submitted_at: 2026-11-30T13:09:20.249Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P95Z7S0C6316VPFQNH6QNZ
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765ded32d8f044ab83e","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765d9f433c32b055e0f
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-LF (luminallactate)"
tool_id: upload1
submitted_at: 2026-11-30T13:09:19.510Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P95YGP214MHB4V79B2BSMP
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765d9f433c32b055e0f","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765d19f2942968dd437
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-LD (luminalpregnant)"
tool_id: upload1
submitted_at: 2026-11-30T13:09:20.847Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:42:24.804Z
attempt_id: 01M8P95ZTFKBT7MQ7WXDZWV1W8
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765d19f2942968dd437","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e285693a89356aa15","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867659fb0a2892e00b6b8
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-LB (luminalvirgin)"
tool_id: upload1
submitted_at: 2026-11-30T13:09:21.344Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P960A0F7BNEZTY3VDYKSXA
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867659fb0a2892e00b6b8","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d8676585f2ee47cb936e19
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-LC (luminalpregnant)"
tool_id: upload1
submitted_at: 2026-11-30T13:09:21.117Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:42:26.416Z
attempt_id: 01M8P9602XDF64Z7KV6K4MADKP
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676585f2ee47cb936e19","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e5073b6ddf7622a7b","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867658613fdadd317eb68
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: "Import MCL1-LA (luminalvirgin)"
tool_id: upload1
submitted_at: 2026-11-30T13:09:21.576Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8P960H8CBPVMWEP656STZDX
history_id: 11ac94870d0bb33a774ac0cd0a2e5b7c
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867658613fdadd317eb68","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-session
id: 01a22c8b-b452-7499-add6-f808d5a71941
started_at: 2026-11-30T13:01:32.805Z
ended_at: 2026-11-30T13:42:35.606Z
notebook: notebook.md
orphaned_active_steps: 0
```
