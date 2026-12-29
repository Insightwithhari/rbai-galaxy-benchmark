Processed the six luminal samples in the same history using Falco QC, fastp trimming, STAR alignment to mm10, and unstranded featureCounts with the built-in mm10 RefSeq exon annotation.

**The combined per-gene count table is in history dataset HID 135** (“Replace on dataset 134”). It has 27,179 gene rows and one column for each sample:

`GeneID, MCL1-DL, MCL1-DK, MCL1-DJ, MCL1-DI, MCL1-DH, MCL1-DG, MCL1-LF, MCL1-LE, MCL1-LD, MCL1-LC, MCL1-LB, MCL1-LA`

The updated history notebook, **“Mouse mammary basal and luminal RNA-seq: QC, mm10 alignment and gene counts,”** records the per-sample results and links to the count files and BAMs. For the luminal samples, fastp retained **943–968 reads** per sample; STAR unique mapping ranged from **83.33% to 92.15%**, and featureCounts assigned **633–771 reads** per sample.

**Annotation note:** As in the basal run, the external GENCODE M25 GTF upload failed. STAR therefore ran without that GTF, and featureCounts used Galaxy’s built-in mm10 RefSeq exon annotation. Since each file contains only 1,000 reads, this matrix is useful for checking the workflow, not for reliable differential-expression conclusions.