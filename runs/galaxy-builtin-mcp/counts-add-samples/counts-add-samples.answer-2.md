Done. I processed the six luminal samples in the same history and added their gene counts to the basal results.

**The combined count matrix is HID #387**: [download the 12-sample gene-count table](https://usegalaxy.eu/api/datasets/40160950115d555e95df8b7723891a7d/display). It has 25,240 lines and 13 columns: `Geneid` plus one column for each sample. The per-sample count files are also in collection **HID #386**.

I ran FastQC on the raw reads, then fastp with the same settings as before (Q30 quality filtering, minimum length 15 bp, adapter autodetection). It detected no adapters in these luminal reads. They were aligned to **mm10 with HISAT2** and counted with featureCounts using the UCSC mm10 RefGene annotation, exon features, and unstranded counting. The cleaned reads are in collection **HID #359**; the FastQC HTML reports are in **HID #366**.

| Sample | Group | Reads retained after fastp | Raw-read Q30 bases | Reads assigned to genes |
|---|---|---:|---:|---:|
| MCL1-DL | Basal, lactating | 949 | 93.78% | 745 |
| MCL1-DK | Basal, lactating | 954 | 93.75% | 763 |
| MCL1-DJ | Basal, pregnant | 963 | 94.36% | 731 |
| MCL1-DI | Basal, pregnant | 944 | 93.12% | 738 |
| MCL1-DH | Basal, virgin | 953 | 93.66% | 719 |
| MCL1-DG | Basal, virgin | 962 | 94.35% | 757 |
| MCL1-LF | Luminal, lactating | 936 | 93.32% | 780 |
| MCL1-LE | Luminal, lactating | 925 | 93.32% | 784 |
| MCL1-LD | Luminal, pregnant | 944 | 93.74% | 719 |
| MCL1-LC | Luminal, pregnant | 916 | 92.76% | 679 |
| MCL1-LB | Luminal, virgin | 938 | 93.13% | 686 |
| MCL1-LA | Luminal, virgin | 937 | 93.68% | 658 |

These are counts from only the supplied 1,000-read subsets per sample, so treat them as a quick-processing result rather than full-library expression estimates.