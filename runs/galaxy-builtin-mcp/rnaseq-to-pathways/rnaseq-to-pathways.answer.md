I **couldn’t complete the analysis**, so I can’t report trustworthy differentially expressed genes or over-represented biological processes.

In the requested history, I started fetching the inputs and submitted FastQC and fastp jobs for the 12 reads. At my last check, several downloads were still queued or running, and the QC and trimming jobs had not finished.

I also found that my alignment attempt selected **apiMel3**, not **mm10**; it is not a valid result for your request. The DESeq2 attempts likewise did not select the count-matrix/sample-sheet input mode correctly. **Please don’t use those alignment or DESeq2 outputs as results.** No valid mm10 gene counts, pregnancy-versus-lactation differential analysis, or length-aware GO analysis was completed.