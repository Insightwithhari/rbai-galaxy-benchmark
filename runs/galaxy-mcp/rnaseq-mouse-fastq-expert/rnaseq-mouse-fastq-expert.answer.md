I submitted the analysis in **“rbai-bench rnaseq-mouse 1795921127634”**.

- Added all **12 single-end reads** as `fastqsanger.gz`, with the sample and group in each dataset name, and uploaded both TSVs as `tabular`.
- Submitted **FastQC** and **Cutadapt** jobs for all 12 reads. Cutadapt is configured with the requested 3′ adapter, quality cutoff **20**, and minimum length **20**.
- Submitted **MultiQC** to aggregate the FastQC reports.
- Submitted **HISAT2** mapping jobs against built-in **mm10** and **featureCounts** jobs using its built-in **mm10** annotation.
- Submitted **limma-voom** using the uploaded count matrix and factor file, the `basalpregnant-basallactate` contrast, and the filter **CPM ≥ 0.5 in at least 2 samples**.

**The work is still processing in Galaxy; results are not complete yet.** At the last check, some remote uploads and analysis jobs were still running or queued, and I hadn’t seen errors.