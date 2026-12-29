Work is underway in Galaxy history **rbai-bench rnaseq-mouse 1795885610381** (`11ac94870d0bb33aa52b255fca2eea44`).

- **Read uploads:** all 12 were submitted as `fastqsanger.gz`, with sample and group in each filename. The read uploads are still running.
- **FastQC:** 12 per-sample jobs submitted (`0.74+galaxy1`).
- **Cutadapt:** 12 per-sample jobs submitted (`5.2+galaxy3`), with the requested 3′ adapter, quality cutoff 20, minimum length 20, and report output.
- **MultiQC:** submitted (`1.35+galaxy6`) to combine FastQC and Cutadapt reports.
- **HISAT2:** 12 jobs submitted against the built-in `mm10` index.
- **featureCounts:** 12 jobs submitted using the built-in `mm10` annotation, unstranded and single-end.
- **Limma-voom:** the factor file upload is complete and its contents show `CellTypeStatus` groups, including `basalpregnant` and `basallactate`. The `countdata.tsv` upload is still running, so I have not submitted limma yet; I’ll inspect the count matrix when it is ready, then run the requested contrast and CPM filter.

The submitted analysis jobs are currently reported as **new**; their outputs are not yet available. An initial HISAT2 submission used mismatched inputs, so I cancelled those jobs and submitted a corrected batch. The cancelled jobs are not part of the analysis. I’ll continue when Galaxy reports the pending jobs and upload have finished.