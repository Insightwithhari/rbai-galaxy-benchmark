I’ve started the analysis in **“rbai-bench rnaseq-mouse 1795885160178”** (history ID `11ac94870d0bb33a29a21b7aa12ef1c1`).

- The 12 FASTQ uploads are still in progress or have just started completing. FastQC checks and fastp cleanup have been submitted; HISAT2 alignments use the **mm10** built-in reference and are configured to stop after the first **1,000 reads in each cleaned input**. featureCounts gene-count jobs are queued behind those alignments.
- The provided sample sheet has been read. A DESeq2 request has been accepted using the full count matrix, with `CellTypeStatus` as the design factor and **basallactate as reference** versus **basalpregnant as target**. Galaxy has not created its DESeq2 job yet.
- I also submitted two redundant processing batches while resolving the input IDs, including a mistaken FASTQC/fastp input on the count table. Those are separate from the intended read analysis; I’ll check Galaxy’s records for their outcomes.

The analysis is **not finished**, so I don’t yet have QC findings, gene counts, or differential-expression results to report. Galaxy will notify me as the pending uploads and jobs finish, and I’ll continue from those records.