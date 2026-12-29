## Mouse mammary gland RNA-seq analysis {#mammary-rnaseq}

Requested analysis: QC, trim, align the 12 supplied single-end FASTQ samples to mm10, and quantify genes; separately test basal pregnancy versus basal lactation using the supplied full count matrix and sample sheet. Target history: [rbai-bench rnaseq-mouse 1796078372711](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a7b532757092c2431).

**Input verification:** all 14 URL uploads completed with Galaxy state `ok`. The 12 FASTQ datasets are `fastqsanger.gz`, nonempty, and each reports 1,000 sequences (4,000 FASTQ lines); previews show four-line FASTQ records with 100-nt reads. See the 12 inputs in the [analysis history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a7b532757092c2431). The [full count matrix](https://usegalaxy.eu/datasets/40160950115d555e7b5cc99019cae0cf) is tabular with 27,180 data rows and 13 columns (EntrezGeneID plus the 12 samples); its sample headers match the first column in the [factor sheet](https://usegalaxy.eu/datasets/40160950115d555eec45dc9e26e69cf1), which contains 12 samples and 2 columns. Group labels include basalvirgin, basalpregnant, basallactate, and the three luminal conditions. For DE, use basalpregnant as target and basallactate as reference, so positive log2 fold change means higher in pregnancy.

**Collection verification:** the approved [build-list job](https://usegalaxy.eu/jobs/4838ba20a6d867659614ae9bdda17e8e/view) returned `ok`. The resulting [12-sample FASTQ collection](https://usegalaxy.eu/collection/67dfa7efa43621e4/sheet) is a populated `list` with 12 elements, all state `ok` and datatype `fastqsanger.gz`; each element ID matches its sample (MCL1-DG through MCL1-LF), with no missing or failed elements.

The IWC [single-end RNA-seq QC/alignment/count workflow](https://usegalaxy.eu/published/workflow?id=718144abddfb0e18) is imported and has been invoked under approved proposal `prop-ggd0ze`. The [workflow invocation](https://usegalaxy.eu/workflows/invocations/4bbc2a49f07daded) reported `new` at submission; QC, trimming, mapping/counting, and output verification are pending. Invocation uses the verified [12-sample FASTQ collection](https://usegalaxy.eu/collection/67dfa7efa43621e4/sheet), the [GENCODE vM25 GRCm38 GTF](https://usegalaxy.eu/datasets/40160950115d555e9a121a594186c15d), `mm10full`, unstranded reads, additional QC enabled, featureCounts enabled, and Cufflinks/StringTie expression outputs disabled. The annotation is verified `ok`: 887,816,948 bytes, about 1.9 million lines and 9 columns; its header identifies GRCm38/M25 (Ensembl 100), and the preview uses `chr1` naming compatible with mm10. The workflow template warned that legacy runtime values might affect API execution; inspect invocation state and every expected output after completion.

**DESeq2 verification:** the initial proposal `prop-nfk56q` was rejected before job creation (HTTP 400) because the dynamic factor selector expects a column index; `CellTypeStatus` is column 2. Corrected proposal `prop-tbgwva` used factor index `2` and was approved. The [DESeq2 job](https://usegalaxy.eu/jobs/4838ba20a6d867653d97fa80130fdc68/view) completed `ok` (exit code 0). The [results table](https://usegalaxy.eu/datasets/40160950115d555e4b816716c4695b27) is nonempty with 27,179 gene rows and 7 fields (`GeneID`, base mean, log2 fold change, standard error, Wald statistic, p-value, adjusted p-value); its sample table/log confirms the intended contrast: 2 basal lactation replicates (DK, DL) versus 2 basal pregnancy replicates (DI, DJ), `~CellTypeStatus`, pregnancy versus lactation. The DESeq2 stderr confirms it estimated size factors and fit/tested the model; the stdout phrase “No size factor was used” refers to no user-supplied factor (internal size-factor estimation ran). At the run’s alpha 0.1, its summary reports 2,627 positive and 2,352 negative LFC genes among 20,024 with nonzero counts, with zero outliers. The [diagnostic PDF](https://usegalaxy.eu/datasets/40160950115d555e477471aedc2754ab) is a nonempty 4.3 MB `pdf` dataset. Result evidence inspected. The approved [Filter1 job](https://usegalaxy.eu/jobs/4838ba20a6d86765768cb877cfc02990/view) completed `ok`; the [filtered gene table](https://usegalaxy.eu/datasets/40160950115d555eb2a9f85554013981) is nonempty, tabular, 4,979 rows by 7 columns, and previews GeneID/log2FC/P-adj values passing `c7 < 0.1`. Its metadata says 18.32% of 27,179 rows were retained and 12,107 rows with invalid `NA` adjusted p-values were skipped. The 4,979 retained rows agree with the DESeq2 summary (2,627 positive + 2,352 negative LFC at adjusted p < 0.1); no log2FC cutoff was applied. GTF upload job [completed `ok`](https://usegalaxy.eu/jobs/4838ba20a6d86765a85a716389ef3293/view), and its verified annotation details are recorded above.

```orbit-job
job_id: 4838ba20a6d86765167241c16bc4539a
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-DL basal lactate FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:47.501Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:11.341Z
attempt_id: 01M8Q9Y5FD9QSW13G4XHKVE79Y
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765167241c16bc4539a","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e907bc289237603a2","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676511562b25ad1fb215
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload factor sample sheet
tool_id: upload1
submitted_at: 2026-11-30T22:41:54.556Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:11.596Z
attempt_id: 01M8Q9YCBWAQXESTVFAQT3H81F
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676511562b25ad1fb215","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eec45dc9e26e69cf1","ext":"tabular"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765feb7975a547a2fc6
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-LE luminal lactate FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:52.523Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:12.093Z
attempt_id: 01M8Q9YACBBWNGDY8TWWFC8MXX
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765feb7975a547a2fc6","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e4964f6970ef14d11","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765d29880a056233d10
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-LA luminal virgin FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:53.964Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:37:57.467Z
attempt_id: 01M8Q9YBSB4H7Z35P8TK2H9M43
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765d29880a056233d10","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ef0e380adf20edc69","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676528de4d9591652c16
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-DK basal lactate FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:48.619Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:12.377Z
attempt_id: 01M8Q9Y6JBP373AQAX01WMS5EX
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676528de4d9591652c16","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ef3f4e642d815c6d0","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867659cfb4194e8440358
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-LD luminal pregnant FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:52.839Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:37:57.955Z
attempt_id: 01M8Q9YAP7RCXMZS9NCJNDM2XW
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867659cfb4194e8440358","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e20e17caed7829c08","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765fd23c2d0e1657a1f
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-LB luminal virgin FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:53.745Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:37:58.298Z
attempt_id: 01M8Q9YBJGCK36HK6GJFD24EF3
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765fd23c2d0e1657a1f","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e30a11e5aa8d72c28","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765700994f17e4158a4
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-DG basal virgin FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:51.811Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:37:58.635Z
attempt_id: 01M8Q9Y9P2H6123T6YH5Y3SQ6E
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765700994f17e4158a4","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ea885aa5786f2c571","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867654dc7403a9d82bc3b
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-LC luminal pregnant FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:53.118Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:12.651Z
attempt_id: 01M8Q9YAYXFDW75S6GW4RQE79E
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867654dc7403a9d82bc3b","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e0f7b94f58baf6c1f","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765f6d3257628e3aed1
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-DI basal pregnant FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:50.045Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:00.075Z
attempt_id: 01M8Q9Y7YW53H5TGDEP6PX5V6T
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765f6d3257628e3aed1","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e999dd624404349a4","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867652b44eda73bd14b10
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-DH basal virgin FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:51.007Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:00.331Z
attempt_id: 01M8Q9Y8WZCTBHJQ1WDYB8A2QR
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867652b44eda73bd14b10","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eb97d78979e285cee","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765eab70433a8006283
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-LF luminal lactate FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:52.082Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:00.845Z
attempt_id: 01M8Q9Y9YJ3VP3X9SQ2NTCJC0R
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765eab70433a8006283","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ecf75ac033daf80e4","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867656dfbf17708da9d1d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload MCL1-DJ basal pregnant FASTQ
tool_id: upload1
submitted_at: 2026-11-30T22:41:49.242Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:01.222Z
attempt_id: 01M8Q9Y75SR9XGFMMQKM8AZWXK
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867656dfbf17708da9d1d","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e82a9e16e02957289","ext":"fastqsanger.gz"}]}]
```

```orbit-job
job_id: 4838ba20a6d867651e2b1fdc2ebaaf6d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Upload full count matrix
tool_id: upload1
submitted_at: 2026-11-30T22:41:54.247Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:38:13.255Z
attempt_id: 01M8Q9YC27648V24Q4T1K524AG
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867651e2b1fdc2ebaaf6d","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e7b5cc99019cae0cf","ext":"tabular"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765a85a716389ef3293
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Fetch GENCODE vM25 mm10 annotation
tool_id: upload1
submitted_at: 2026-11-30T23:40:41.772Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-12-01T00:05:12.397Z
attempt_id: 01M8QDA0XCGZEVXD61FAFJKGX5
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765a85a716389ef3293","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e9a121a594186c15d","ext":"gtf"}]}]
```

```orbit-proposal
proposal_id: prop-b9dw0r
step_anchor: mammary-rnaseq
label: Build named list collection for the 12 FASTQs
target: {"kind":"tool","tool_id":"__BUILD_LIST__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a7b532757092c2431
inputs: [{"slot":"datasets_0|input","src":"hda","id":"40160950115d555ea885aa5786f2c571"},{"slot":"datasets_1|input","src":"hda","id":"40160950115d555eb97d78979e285cee"},{"slot":"datasets_2|input","src":"hda","id":"40160950115d555e999dd624404349a4"},{"slot":"datasets_3|input","src":"hda","id":"40160950115d555e82a9e16e02957289"},{"slot":"datasets_4|input","src":"hda","id":"40160950115d555ef3f4e642d815c6d0"},{"slot":"datasets_5|input","src":"hda","id":"40160950115d555e907bc289237603a2"},{"slot":"datasets_6|input","src":"hda","id":"40160950115d555ef0e380adf20edc69"},{"slot":"datasets_7|input","src":"hda","id":"40160950115d555e30a11e5aa8d72c28"},{"slot":"datasets_8|input","src":"hda","id":"40160950115d555e0f7b94f58baf6c1f"},{"slot":"datasets_9|input","src":"hda","id":"40160950115d555e20e17caed7829c08"},{"slot":"datasets_10|input","src":"hda","id":"40160950115d555e4964f6970ef14d11"},{"slot":"datasets_11|input","src":"hda","id":"40160950115d555ecf75ac033daf80e4"}]
overrides: [{"param":"datasets_0|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_0|id_cond|identifier","value":"MCL1-DG","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_1|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_1|id_cond|identifier","value":"MCL1-DH","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_2|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_2|id_cond|identifier","value":"MCL1-DI","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_3|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_3|id_cond|identifier","value":"MCL1-DJ","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_4|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_4|id_cond|identifier","value":"MCL1-DK","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_5|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_5|id_cond|identifier","value":"MCL1-DL","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_6|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_6|id_cond|identifier","value":"MCL1-LA","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_7|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_7|id_cond|identifier","value":"MCL1-LB","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_8|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_8|id_cond|identifier","value":"MCL1-LC","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_9|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_9|id_cond|identifier","value":"MCL1-LD","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_10|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_10|id_cond|identifier","value":"MCL1-LE","rationale":"Label the collection element with its biological sample ID."},{"param":"datasets_11|id_cond|id_select","value":"manual","rationale":"Use human-readable sample IDs for stable mapping to the sample sheet."},{"param":"datasets_11|id_cond|identifier","value":"MCL1-LF","rationale":"Label the collection element with its biological sample ID."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: 2440024b2f47c6f54ef0a59ce6c86a7c189992ff5f7ebaeec2601f3b129510f8
created_at: 2026-11-30T23:41:16.697Z
spec_revision: ef0df1ec96238d6d1df3eab8dfab743f11747faed9fa494c317391204993abac
```

```orbit-proposal
proposal_id: prop-nfk56q
step_anchor: mammary-rnaseq
label: "DESeq2: basal pregnancy vs basal lactation"
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/deseq2/deseq2/2.11.40.8+galaxy6","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a7b532757092c2431
inputs: [{"slot":"select_data|count_matrix_file","src":"hda","id":"40160950115d555e7b5cc99019cae0cf"},{"slot":"select_data|sample_sheet","src":"hda","id":"40160950115d555eec45dc9e26e69cf1"}]
overrides: [{"param":"select_data|how","value":"count_matrix","rationale":"The supplied data are one matrix with all 12 sample columns."},{"param":"select_data|design_formula_mode|mode","value":"automatic","rationale":"Use the sample sheet's condition factor for the model."},{"param":"select_data|design_formula_mode|factor","value":"CellTypeStatus","rationale":"This column encodes all six cell-state groups, including the two basal conditions of interest."},{"param":"select_data|design_formula_mode|reference_level","value":"basallactate","rationale":"Make lactating basal cells the comparison baseline."},{"param":"select_data|design_formula_mode|target_level","value":"basalpregnant","rationale":"Estimate pregnancy relative to lactation; positive log2 fold change indicates higher pregnancy expression."},{"param":"header","value":true,"rationale":"The count matrix has a header row with sample names."},{"param":"tximport|tximport_selector","value":"count","rationale":"Use the provided raw gene-count matrix, not transcript abundance import."}]
predicate: {"kind":"exists_with_ext","ext":"tabular","min_count":1}
assertions: []
template_digest: 920c938c33f6215b022f64ed7c346b1e6c7710ddb0bcd8ee08ed0645c7d246b1
created_at: 2026-11-30T23:41:42.971Z
spec_revision: dd04b466d7afcec7c9259740206d56f5de6dc9f09ee6f740e8f8f5eba8a0e54a
```

```orbit-job
job_id: 4838ba20a6d867659614ae9bdda17e8e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: Build named list collection for the 12 FASTQs
tool_id: __BUILD_LIST__
submitted_at: 2026-11-30T23:43:29.408Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:43:42.223Z
attempt_id: 01M8QDF4M08N91GYKYMV6FBC0W
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867659614ae9bdda17e8e","tool_id":"__BUILD_LIST__","tool_version":"1.2.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-tbgwva
step_anchor: mammary-rnaseq
label: "DESeq2: basal pregnancy vs basal lactation (corrected factor column)"
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/deseq2/deseq2/2.11.40.8+galaxy6","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a7b532757092c2431
inputs: [{"slot":"select_data|count_matrix_file","src":"hda","id":"40160950115d555e7b5cc99019cae0cf"},{"slot":"select_data|sample_sheet","src":"hda","id":"40160950115d555eec45dc9e26e69cf1"}]
overrides: [{"param":"select_data|how","value":"count_matrix","rationale":"The supplied data are one matrix with all 12 sample columns."},{"param":"select_data|design_formula_mode|mode","value":"automatic","rationale":"Use the sample sheet's condition factor for the model."},{"param":"select_data|design_formula_mode|factor","value":"2","rationale":"Galaxy's dynamic data-column selector uses one-based column indices; column 2 is CellTypeStatus, the condition factor."},{"param":"select_data|design_formula_mode|reference_level","value":"basallactate","rationale":"Make lactating basal cells the comparison baseline."},{"param":"select_data|design_formula_mode|target_level","value":"basalpregnant","rationale":"Estimate pregnancy relative to lactation; positive log2 fold change indicates higher pregnancy expression."},{"param":"header","value":true,"rationale":"The count matrix has a header row with sample names."},{"param":"tximport|tximport_selector","value":"count","rationale":"Use the provided raw gene-count matrix, not transcript abundance import."}]
predicate: {"kind":"exists_with_ext","ext":"tabular","min_count":1}
assertions: []
template_digest: 920c938c33f6215b022f64ed7c346b1e6c7710ddb0bcd8ee08ed0645c7d246b1
created_at: 2026-11-30T23:45:33.038Z
spec_revision: c0720f10bfcf77e07dba9ab551feeda5f6e4ee0f76a5a0c1686963c500838354
```

```orbit-job
job_id: 4838ba20a6d867653d97fa80130fdc68
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: "DESeq2: basal pregnancy vs basal lactation"
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/deseq2/deseq2/2.11.40.8+galaxy6
submitted_at: 2026-11-30T23:46:13.209Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:54:57.603Z
attempt_id: 01M8QDM4JS984J9QDT9YGG53CP
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867653d97fa80130fdc68","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/deseq2/deseq2/2.11.40.8+galaxy6","tool_version":"2.11.40.8+galaxy6","state":"ok","outputs":[{"id":"40160950115d555e4b816716c4695b27","ext":"tabular"},{"id":"40160950115d555e477471aedc2754ab","ext":"pdf"}]}]
```

```orbit-proposal
proposal_id: prop-ewnc1v
step_anchor: mammary-rnaseq
label: Filter DESeq2 genes at adjusted p-value < 0.1
target: {"kind":"tool","tool_id":"Filter1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a7b532757092c2431
inputs: [{"slot":"input","src":"hda","id":"40160950115d555e4b816716c4695b27"}]
overrides: [{"param":"cond","value":"c7 < 0.1","rationale":"Column 7 is adjusted p-value; alpha 0.1 matches the DESeq2 run's default summary threshold."},{"param":"header_lines","value":0,"rationale":"The DESeq2 results file preview begins directly with data rows and has no header line to skip."}]
predicate: {"kind":"exists_with_ext","ext":"tabular","min_count":1}
assertions: []
template_digest: 4481382af91e12d12032ed63ac5ad1ca41b8595014f143e53fe92cfc398bc01c
created_at: 2026-11-30T23:58:00.813Z
spec_revision: a8b0e25a7adf7fe5420b1ffcae2b64d11873224d76c661fa7119a810815336ba
```

```orbit-job
job_id: 4838ba20a6d86765768cb877cfc02990
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: "Filter DESeq2 genes at adjusted p-value < 0.1"
tool_id: Filter1
submitted_at: 2026-11-30T23:58:36.213Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-12-01T00:05:42.439Z
attempt_id: 01M8QEAT5MPDN5Z8DXNYJPS863
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765768cb877cfc02990","tool_id":"Filter1","tool_version":"1.1.1","state":"ok","outputs":[{"id":"40160950115d555eb2a9f85554013981","ext":"tabular"}]}]
```

```orbit-proposal
proposal_id: prop-ggd0ze
step_anchor: mammary-rnaseq
label: QC, trim, align, and quantify 12 single-end samples on mm10
target: {"kind":"workflow","workflow_id":"718144abddfb0e18","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a7b532757092c2431
inputs: [{"slot":"0","src":"hdca","id":"67dfa7efa43621e4"},{"slot":"4","src":"hda","id":"40160950115d555e9a121a594186c15d"}]
overrides: [{"param":"1","value":"","rationale":"Leave the adapter unspecified so fastp auto-detects it from the reads."},{"param":"2","value":true,"rationale":"Enable additional per-sample QC reports because the request includes read quality assessment."},{"param":"3","value":"mm10full","rationale":"Align against the requested mm10 reference."},{"param":"5","value":"unstranded","rationale":"The library strandedness is not documented; unstranded counting avoids discarding compatible reads based on an unsupported assumption."},{"param":"6","value":true,"rationale":"Use featureCounts to produce gene-level read counts."},{"param":"7","value":false,"rationale":"FPKM estimation is not requested; omit this optional downstream quantification."},{"param":"9","value":false,"rationale":"StringTie FPKM/TPM output is not requested; omit this optional downstream quantification."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: d288c29cbdf0a1aca30aaf7cef7a5d72fafa6bec0fa43dca5912bbfa883cdb06
created_at: 2026-12-01T00:07:30.430Z
spec_revision: 12089b2d418ac8c6df9f2181de7163c296ae5e764645d2739ee6bb656d87b245
```

```orbit-invocation
invocation_id: 4bbc2a49f07daded
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mammary-rnaseq
label: QC, trim, align, and quantify 12 single-end samples on mm10
submitted_at: 2026-12-01T00:09:06.112Z
status: in_progress
summary: 
server_verified: true
total_steps: 28
completed_steps: 17
total_jobs: 65
completed_jobs: 40
failed_jobs: 0
last_polled_at: 2026-12-01T01:10:44.099Z
attempt_id: 01M8QEY1A01JGBTM7QD7SQAMA5
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
```

```orbit-invocation
invocation_id: 2a008003bb6f8221
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: workflow 0a331bc6d07f34b5 (found on Galaxy)
submitted_at: 2026-12-01T00:09:14.226Z
status: in_progress
summary: 
server_verified: true
total_steps: 6
completed_steps: 4
total_jobs: 25
completed_jobs: 16
failed_jobs: 0
last_polled_at: 2026-12-01T01:10:44.333Z
attempt_id: 01M8QF3VM4SJVGSHQ3GXRRFBKV
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: unknown
enrichment: pending
enrichment_attempts: 0
```

```orbit-invocation
invocation_id: f8159ff24ef841c1
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: workflow 81173028d5e4e0d3 (found on Galaxy)
submitted_at: 2026-12-01T00:09:14.226Z
status: in_progress
summary: 
server_verified: true
total_steps: 10
completed_steps: 3
total_jobs: 73
completed_jobs: 30
failed_jobs: 0
last_polled_at: 2026-12-01T01:10:44.574Z
attempt_id: 01M8QF3VM4EBV2CEHQDVZEJHXX
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: unknown
enrichment: pending
enrichment_attempts: 0
```

```orbit-invocation
invocation_id: 69fbab2743f94664
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: workflow 907d590f8dd333aa (found on Galaxy)
submitted_at: 2026-12-01T00:09:14.226Z
status: in_progress
summary: 
server_verified: true
total_steps: 12
completed_steps: 5
total_jobs: 5
completed_jobs: 2
failed_jobs: 0
last_polled_at: 2026-12-01T01:10:44.827Z
attempt_id: 01M8QF3VM4YJ5YD3VRP9B078K3
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: unknown
enrichment: pending
enrichment_attempts: 0
```

```orbit-invocation
invocation_id: edaf9324b61fd271
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: workflow 8c141420042ea625 (found on Galaxy)
submitted_at: 2026-12-01T00:09:14.226Z
status: in_progress
summary: 
server_verified: true
total_steps: 7
completed_steps: 4
total_jobs: 36
completed_jobs: 35
failed_jobs: 0
last_polled_at: 2026-12-01T01:10:45.054Z
attempt_id: 01M8QF3VM4875HSR36W4H8FQTK
history_id: 11ac94870d0bb33a7b532757092c2431
submitted_by: unknown
enrichment: pending
enrichment_attempts: 0
```

```orbit-session
id: 01a22e9d-9b38-7219-819a-79640dbafd6a
started_at: 2026-11-30T22:40:39.386Z
ended_at: 2026-12-01T01:10:59.892Z
notebook: notebook.md
orphaned_active_steps: 0
```
