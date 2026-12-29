Done in **`rbai-bench counts-add-samples 1798369325400`**. All six supplied files contained 1,000 100-bp reads.

### Quality and cleanup

I ran FastQC on the raw reads and fastp for adapter/quality trimming (Q30 threshold; minimum read length 15 bp). Fastp detected no adapter sequence. Raw-read Q30 fractions were 93.1–94.4%; the cleaned read counts were:

| Sample | Group | Reads retained |
|---|---|---:|
| MCL1-DL | Lactating (`basallactate`) | 949 |
| MCL1-DK | Lactating (`basallactate`) | 954 |
| MCL1-DJ | Pregnant (`basalpregnant`) | 963 |
| MCL1-DI | Pregnant (`basalpregnant`) | 944 |
| MCL1-DH | Virgin (`basalvirgin`) | 953 |
| MCL1-DG | Virgin (`basalvirgin`) | 962 |

### Alignment and gene counts

The cleaned reads were aligned with **HISAT2 to mm10**, then counted with **featureCounts** using the UCSC mm10 RefGene annotation, exon features, `gene_id`, and unstranded counting.

| Sample | FeatureCounts-assigned reads |
|---|---:|
| MCL1-DL | 745 |
| MCL1-DK | 763 |
| MCL1-DJ | 731 |
| MCL1-DI | 738 |
| MCL1-DH | 719 |
| MCL1-DG | 757 |

In the history, the **joined gene-by-sample count matrix is HID #290** (25,240 lines, 7 columns: gene ID plus six samples). The per-sample count tables are in **collection HID #274**. The cleaned FASTQs are in **collection HID #297**; raw FastQC HTML reports are in **collection HID #282**.

**Method note:** The STAR workflow could not use an mm10 index available on this Galaxy server, so I used its cached HISAT2 mm10 index instead. The successful alignments are the HISAT2 BAMs with dbkey `mm10`. There are some failed/cancelled intermediate entries from checking the reference/index; use the successful outputs listed above. Because these are only the first 1,000 reads per sample, the counts are a quick subset result, not full-library gene-expression estimates.