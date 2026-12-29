Completed in **`rbai-bench rnaseq-mouse 1798366390193`**. All history datasets finished successfully.

- Ran **FastQC** on all 12 raw FASTQs, **fastp** cleanup, **HISAT2** alignment to **mm10**, and **featureCounts** gene counting. Per-sample count tables and tool reports are in the history.
- Example for MCL1-DI: FastQC passed basic statistics and per-base quality; fastp retained 979 of 1,000 reads and improved Q20/Q30 fractions from 97.06%/93.12% to 98.24%/94.42%. HISAT2 reported 97.85% overall alignment. The featureCounts output is a small-subset count table, not the basis for the differential-expression test.
- Ran **DESeq2** on the supplied full count table and sample sheet, with design `~ CellTypeStatus`, comparing **basalpregnant vs basallactate**. The result contains **5,919 genes with adjusted p-value < 0.1**: 3,093 higher in pregnancy and 2,826 higher in lactation. Positive log2 fold change means higher in pregnancy.

| Gene | Entrez ID | log2FC (pregnancy vs lactation) | Adjusted p-value |
|---|---:|---:|---:|
| Csn1s2b | 12992 | -6.096 | 3.24e-85 |
| Cldn4 | 12740 | +5.321 | 5.90e-80 |
| Gjb3 | 14620 | +3.578 | 5.50e-66 |
| Mrgprf | 211577 | -5.155 | 2.24e-60 |
| Tnni2 | 21953 | -5.752 | 8.75e-58 |
| Wif1 | 24117 | +1.818 | 1.63e-56 |
| Myof | 226101 | -2.326 | 4.09e-53 |
| Ecrg4 | 78896 | +2.802 | 4.16e-49 |
| Lif | 16878 | +3.710 | 7.57e-47 |
| Krt19 | 16669 | -2.302 | 7.57e-47 |

The full DESeq2 results and the `padj < 0.1` subset are in the history, along with **a Galaxy notebook** that summarizes the analysis and links the per-sample count tables.

**Important caveat:** differential expression was tested using the provided full experiment count matrix. The FASTQs contain only 1,000 reads per sample, so their derived counts are not suitable for standalone differential-expression inference.