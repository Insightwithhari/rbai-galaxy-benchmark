Completed the QC, trimming, mm10 alignment, and gene counting in **“rbai-bench counts-add-samples 1798369326852.”** The history contains a notebook, **“Mouse mammary basal-cell RNA-seq: QC, mm10 alignment and gene counts,”** with the results and links to each sample’s BAM, count table, and assignment summary.

| Sample | Group | Reads retained after fastp | STAR uniquely mapped | featureCounts assigned | Gene-count table HID |
|---|---|---:|---:|---:|---:|
| MCL1-DL | basallactate | 982/1,000 | 88.90% | 736 | **56** |
| MCL1-DK | basallactate | 985/1,000 | 90.15% | 763 | **62** |
| MCL1-DJ | basalpregnant | 980/1,000 | 88.57% | 714 | **64** |
| MCL1-DI | basalpregnant | 979/1,000 | 87.03% | 725 | **66** |
| MCL1-DH | basalvirgin | 987/1,000 | 86.12% | 707 | **60** |
| MCL1-DG | basalvirgin | 989/1,000 | 87.77% | 722 | **58** |

Falco QC reports were generated for all six raw samples. Their basic statistics passed, with zero reads flagged as poor quality; fastp reported pre-filter Q20 bases of about **97.1–98.0%**. Fastp retained **5,902 of 6,000 reads** total.

**Annotation note:** the external GENCODE M25 GTF upload failed. STAR alignment was completed against the Galaxy **mm10 Full** index without that GTF; gene counts used featureCounts’ built-in **mm10 RefSeq exon** annotation, with unstranded gene-level counting. The count tables have 27,179 gene rows plus a header. The STAR logs report no annotated splice junctions.

Because these files contain only the first 1,000 reads per sample, treat the counts as pipeline/output checks—not as reliable expression estimates or a basis for differential-expression conclusions.