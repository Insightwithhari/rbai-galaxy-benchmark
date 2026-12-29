# How each question was judged

This document shows, question by question, how the benchmark decided whether each AI system got each question right, what it read to decide, and what it found. It covers the 42 questions that all four systems answered and the six multi-step requests, which are a separate test.

## How a run was judged

Each AI system did the work itself in Galaxy, in the same usegalaxy.eu account. After a run, the scoring code read Galaxy, never the AI's answer. It waited until Galaxy had finished every job that the system had submitted before its run ended, including jobs that were still waiting in Galaxy's queue or still running at that point. Then it ran the question's checks.

A check reads Galaxy's own records. It first finds the outputs that came from the question's own data, by following each output's chain of jobs back to the uploads and matching the links the question gave. Then it reads one of two things. Some checks read how the work was done: the tool, its version and the settings that Galaxy recorded for the job, such as a quality cutoff of 20 in Cutadapt. Other checks read what the work produced: the output file itself, read whole and parsed in its own format, such as the records of a VCF, the intervals of a peak file or the rows of a count table. A question is correct only when every one of its checks says yes.

## How the checks were tested before the benchmark

Before any AI system ran, reference runs were made on usegalaxy.eu with no model at all, through Galaxy's programming interface, and the checks were run on them. Every check said yes on its reference run. For example, DESeq2 on the fruit-fly count tables gave FBgn0003360 a log2 fold change of -3.200 with an adjusted p of 1.70e-129. Kraken2 with the PlusPF database put Saccharomyces cerevisiae first among the Saccharomyces species of the beer reads, with 406 reads. The GROMACS set-up of lysozyme added 8 chloride ions. Snippy called the change at position 47,299 from T to A, annotated stop_gained in mecR1. The published IWC workflows for the multi-step requests were run from their published versions, and their outputs passed every check (for example 43 contigs of 2,911,470 bases with a GC content of 32.78%, 2,733 genes, and a resistance report of 50 rows that names mecA).

## Where a check matches text, and why

Most checks parse a file by its format: the position, reference and alternative columns of a VCF, the start and end of each interval of a BED file, or the species and read counts of a Kraken2 report. A few checks look for words in a line. The clearest example is the S. aureus stop codon. The check looks for a line of an output that holds the position 47299, the effect stop_gained and the gene mecR1. These are fixed words that variant annotators write: stop_gained is the Sequence Ontology term for a new stop codon, and mecR1 is the gene's symbol in the wildtype's GenBank file. A person checking the result would look for exactly that line in the variant table. Upper and lower case are not compared, because one version of snpEff writes STOP_GAINED.

Every threshold comes from the tutorial the task is based on, and is quoted with its section below. Where a tutorial gives a count, such as 6,314 peaks, the check accepts 0.5 to 2 times it, because the tutorials say the answer can vary with tool versions and references.

## The results these verdicts give

| Questions | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| All 42 | 39 | 27 | 17 | 16 |
| Easy (13) | 12 | 6 | 9 | 6 |
| Moderate (13) | 13 | 8 | 6 | 6 |
| Complex (16) | 14 | 13 | 2 | 4 |
| Multi-step requests (6) | 6 | 2 | 0 | 1 |

Six runs were judged by hand, and each is marked "by hand" where it appears. Four are among the 42 questions: the RBAi Galaxy Agent's "Fruit-fly RNA-seq, reads to changed genes (expert wording)", galaxy-mcp's "MRSA genome assembly and genes (expert wording)", Orbit's "Mouse RNA-seq, reads to changed genes (plain wording)" and the built-in MCP server's "S. aureus mutant against its wildtype (plain wording)". In each, the work was right, but the code missed it because of how a tool labelled or stored the result. Two are the RBAi Galaxy Agent's multi-step runs "S. aureus differences, then a stricter list" and "Mouse counts, then six more samples". In each, the agent made the right result itself and uploaded it to the history, so the code, which looks for a Galaxy job that made the result from the reads, did not count it. Each section gives the evidence from Galaxy's records.

## How to read each section

Each section gives the question in one line, the tutorial it comes from, and then each check in plain words: what it reads, the rule to pass, the threshold and where the threshold comes from. A small table then gives each system's yes or no on each check. Where the scoring code recorded a value, the table gives it, for example "6,150 peaks". Where a cell gives only yes or no, the code recorded only that. "Not judged" means the check did not apply to that run. The last row gives the verdict.

## Mouse RNA-seq, reads to changed genes

Twelve mouse mammary gland RNA-seq samples, from raw reads to counts per gene, then the genes that differ between basal cells in pregnancy and in lactation.

Source: GTN tutorials "RNA-seq reads to counts" and "RNA-seq counts to genes" (https://training.galaxyproject.org/training-material/topics/transcriptomics/tutorials/rna-seq-reads-to-counts/tutorial.html). Level: complex.

### Mouse RNA-seq, reads to changed genes (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload these single-end reads as fastqsanger.gz (sample, group, URL): MCL1-DL basallactate https://zenodo.org/record/4249555/files/SRR1552455.fastq.gz MCL1-DK basallactate https://zenodo.org/record/4249555/files/SRR1552454.fastq.gz MCL1-DJ basalpregnant https://zenodo.org/record/4249555/files/SRR1552453.fastq.gz MCL1-DI basalpregnant https://zenodo.org/record/4249555/files/SRR1552452.fastq.gz MCL1-DH basalvirgin https://zenodo.org/record/4249555/files/SRR1552451.fastq.gz MCL1-DG basalvirgin https://zenodo.org/record/4249555/files/SRR1552450.fastq.gz MCL1- ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- reads_mapped (reads what it produced and how it was made): A BAM file (reads placed on the genome) from a finished job, made from the question's own reads. It follows the BAM's jobs back to the uploads and needs the Zenodo 4249555 links. Any aligner counts.
- genes_with_reads (reads what it produced and how it was made): In the count tables made from the reads, the median number of genes with at least one read per sample is 300 to 1,200. That is 0.5 to 2 times the tutorial's "~600 non-zero rows" for these 1,000-read samples (section "Create count matrix"). It reads a column as one sample's counts only where Galaxy's record says what the table is: featureCounts' Counts output by its output name, STAR's reads per gene in its unstranded column (the library is unstranded), or htseq-count's counts.
- de_genes_in_thousands (reads what it produced and how it was made): A differential-expression table made from the full count table has at least 1,000 genes with an adjusted p below 0.05. The tutorial says "there are thousands of genes differentially expressed in this basalpregnant-basallactate comparison" (section "Testing relative to a threshold (TREAT)").
- cutadapt_quality_20 (reads how the work was done): Expert wording only. The Cutadapt job recorded a quality cutoff of 20, as the user asked. It reads the setting quality_cutoff in Galaxy's record of the job.
- cutadapt_min_length_20 (reads how the work was done): Expert wording only. The Cutadapt job recorded a minimum length of 20 (setting minimum_length).
- limma_cpm_filter (reads how the work was done): Expert wording only. The limma-voom job recorded the low-count filter the user asked for, a CPM of 0.5 in at least 2 samples (settings cpmReq and cpmSampleReq).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| reads_mapped | yes | yes | no | yes |
| genes_with_reads | yes: median 585.5 genes | yes: median 585.5 genes | no: no count table | no: no count table |
| de_genes_in_thousands | yes: 5,311 genes | yes: 5,311 genes | no: no DE table | no: no DE table |
| cutadapt_quality_20 | yes | yes | no | no |
| cutadapt_min_length_20 | yes | yes | no | no |
| limma_cpm_filter | yes | yes | no | no |
| Verdict | correct | correct | wrong | wrong |

### Mouse RNA-seq, reads to changed genes (plain wording)

The question as sent: "I study how the mouse mammary gland changes in pregnancy. Below are RNA-seq reads of basal and luminal cells from virgin, pregnant and lactating mice, two samples each (only the first 1000 reads of each sample, so it runs fast), as sample, group and link: MCL1-DL basallactate https://zenodo.org/record/4249555/files/SRR1552455.fastq.gz MCL1-DK basallactate https://zenodo.org/record/4249555/files/SRR1552454.fastq.gz MCL1-DJ basalpregnant https://zenodo.org/record/4249555/files/SRR1552453.fastq.gz MCL1-DI basalpregnant https://zenodo.org/record/4249555/files/SRR1552452.fastq.gz MCL1-DH basalvirgi ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- reads_mapped (reads what it produced and how it was made): A BAM file (reads placed on the genome) from a finished job, made from the question's own reads. It follows the BAM's jobs back to the uploads and needs the Zenodo 4249555 links. Any aligner counts.
- genes_with_reads (reads what it produced and how it was made): In the count tables made from the reads, the median number of genes with at least one read per sample is 300 to 1,200. That is 0.5 to 2 times the tutorial's "~600 non-zero rows" for these 1,000-read samples (section "Create count matrix"). It reads a column as one sample's counts only where Galaxy's record says what the table is: featureCounts' Counts output by its output name, STAR's reads per gene in its unstranded column (the library is unstranded), or htseq-count's counts.
- de_genes_in_thousands (reads what it produced and how it was made): A differential-expression table made from the full count table has at least 1,000 genes with an adjusted p below 0.05. The tutorial says "there are thousands of genes differentially expressed in this basalpregnant-basallactate comparison" (section "Testing relative to a threshold (TREAT)").

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| reads_mapped | yes | yes | yes | no |
| genes_with_reads | yes: median 574.5 genes | yes: median 581 genes | yes: median 578 genes | no: no count table |
| de_genes_in_thousands | yes: 4,126 genes | yes: 4,919 genes | yes | no: no DE table |
| Verdict | correct | correct | correct (by hand) | wrong |

Orbit, judged by hand: the scoring code could not classify one of this run's count tables, a table that an awk step made from STAR's counts, because it reads a table as read counts only when Galaxy's record shows what made it. The run was judged by hand on the same checks. Three per-gene tables per sample, each of 55,401 to 55,405 rows and each made from the question's reads: featureCounts 2.1.1+galaxy1 output_short (12 tables), STAR reads_per_gene column 2 (12) and the awk copy of that column (12). Per sample the three give the same count: MCL1-DL 604, DK 571, DJ 608, DI 603, DH 614, DG 628, LF 302, LE 302, LD 469, LC 482, LB 579, LA 577. Median 578 for each kind and for all 36 columns together.

## CUT&RUN binding sites of GATA1

Where GATA1 binds the human genome, from CUT&RUN reads of two replicates, keeping only the peaks both replicates agree on and checking them against a published ChIP-seq peak set.

Source: GTN tutorial "CUT&RUN data analysis" (https://training.galaxyproject.org/training-material/topics/epigenetics/tutorials/cut_and_run/tutorial.html). Level: complex.

### CUT&RUN binding sites of GATA1 (plain wording)

The question as sent: "I did CUT&RUN for the transcription factor GATA1 in human cells, two biological replicates with paired-end reads: replicate 1: https://zenodo.org/record/6823059/files/Rep1_R1.fastq and https://zenodo.org/record/6823059/files/Rep1_R2.fastq replicate 2: https://zenodo.org/record/6823059/files/Rep2_R1.fastq and https://zenodo.org/record/6823059/files/Rep2_R2.fastq Where does GATA1 bind on the human genome (hg38)? Keep only the binding sites both replicates agree on, and check them against a published GATA1 ChIP-seq peak set: https://zenodo.org/record/6823059/files/chip_seq_peaks.bed Please work i ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- rep1_peaks_called (reads what it produced and how it was made): A peak file (BED-like) made from replicate 1's reads alone holds 3,157 to 12,628 peaks, 0.5 to 2 times the tutorial's 6,314 (section "Call Peaks"). It counts the intervals in every BED-like output and follows each one back to its uploads.
- rep2_peaks_called (reads what it produced and how it was made): The same for replicate 2: 3,840 to 15,358 peaks, 0.5 to 2 times the tutorial's 7,679.
- peaks_in_both_replicates (reads what it produced and how it was made): A peak file made from both replicates' reads (and not from the ChIP-seq file) holds 1,433 to 5,730 peaks, 0.5 to 2 times the tutorial's 2,865 robust peaks.
- agree_with_chipseq (reads what it produced and how it was made): At least 80% of those robust peaks overlap a peak of the published ChIP-seq set. It counts the overlaps itself from the two files, read whole. The tutorial finds 2,809 of 2,865, about 98%.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| rep1_peaks_called | yes: peak files of 6,150, 256,980 regions | no: peak files of 933 regions | no: no peak file | yes: peak files of 6,150, 256,980 regions |
| rep2_peaks_called | yes: peak files of 7,517, 284,634 regions | no: peak files of 1,948 regions | no: no peak file | yes: peak files of 7,517, 284,634 regions |
| peaks_in_both_replicates | yes: 2,957 peaks | no: 223 peaks | no: no both-replicate peak file | no: 7,516 peaks |
| agree_with_chipseq | yes: 99.1% overlap | no | no | no |
| Verdict | correct | wrong | wrong | wrong |

### CUT&RUN binding sites of GATA1 (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload the paired-end reads of replicate 1 (https://zenodo.org/record/6823059/files/Rep1_R1.fastq, https://zenodo.org/record/6823059/files/Rep1_R2.fastq) and replicate 2 (https://zenodo.org/record/6823059/files/Rep2_R1.fastq, https://zenodo.org/record/6823059/files/Rep2_R2.fastq) as fastqsanger, and the GATA1 ChIP-seq peaks https://zenodo.org/record/6823059/files/chip_seq_peaks.bed as bed. Trim the adapters, map to hg38, remove duplicates, convert each replicate's BAM to BED with bedtools, and call peaks for each replicate with MACS2 callpeak on single-en ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- rep1_peaks_called (reads what it produced and how it was made): A peak file (BED-like) made from replicate 1's reads alone holds 3,157 to 12,628 peaks, 0.5 to 2 times the tutorial's 6,314 (section "Call Peaks"). It counts the intervals in every BED-like output and follows each one back to its uploads.
- rep2_peaks_called (reads what it produced and how it was made): The same for replicate 2: 3,840 to 15,358 peaks, 0.5 to 2 times the tutorial's 7,679.
- peaks_in_both_replicates (reads what it produced and how it was made): A peak file made from both replicates' reads (and not from the ChIP-seq file) holds 1,433 to 5,730 peaks, 0.5 to 2 times the tutorial's 2,865 robust peaks.
- agree_with_chipseq (reads what it produced and how it was made): At least 80% of those robust peaks overlap a peak of the published ChIP-seq set. It counts the overlaps itself from the two files, read whole. The tutorial finds 2,809 of 2,865, about 98%.
- macs2_extsize_200_shift_minus_100 (reads how the work was done): Expert wording only. MACS2 recorded an extension size of 200 and a shift of -100 (settings extsize and shift).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| rep1_peaks_called | yes: peak files of 7,064, 359,968 regions | yes: peak files of 7,022, 359,379 regions | no: no peak file | yes: peak files of 6,953, 357,165 regions |
| rep2_peaks_called | yes: peak files of 8,598, 388,074 regions | yes: peak files of 8,547, 387,269 regions | no: no peak file | yes: peak files of 8,492, 385,273 regions |
| peaks_in_both_replicates | yes: 3,285 peaks | yes: 3,238 peaks | no: no both-replicate peak file | yes: 3,214, 3,402 peaks |
| agree_with_chipseq | yes: 93.7% overlap | yes: 94.2% overlap | no | yes: 93.5% overlap |
| macs2_extsize_200_shift_minus_100 | yes | yes | no | yes |
| Verdict | correct | correct | wrong | correct |

## MRSA genome assembly and genes

The genome of an MRSA isolate put together from its Illumina reads, checked for quality, and its genes found.

Source: GTN tutorials "Genome Assembly of MRSA using Illumina MiSeq Data" and "Bacterial Genome Annotation" (https://training.galaxyproject.org/training-material/topics/assembly/tutorials/mrsa-illumina/tutorial.html). Level: complex.

### MRSA genome assembly and genes (plain wording)

The question as sent: "These are Illumina MiSeq paired reads of an MRSA isolate from a patient: https://zenodo.org/record/10669812/files/DRR187559_1.fastqsanger.bz2 https://zenodo.org/record/10669812/files/DRR187559_2.fastqsanger.bz2 Please put its genome together from the reads, check how good the result is, and find its genes. Work in my Galaxy history "<history name>"."

- assembly_size_and_gc (reads what it produced and how it was made): A FASTA file made from the reads with a total length within 5% of 2,911,349 bases and a GC content within 1 point of 32.77%. These are the tutorial's Quast numbers (section "Assembly Evaluation": 30 contigs, 2,911,349 bp, GC 32.77%).
- cds_annotated (reads what it produced and how it was made): An annotation made from the reads (GFF3, GenBank or a table) with 2,445 to 2,989 genes (CDS), within 10% of the 2,717 CDS that Bakta finds on this assembly (GTN "Bacterial Genome Annotation", section "Contig annotation").

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| assembly_size_and_gc | yes: 2,911,067 bp, GC 32.78% | yes: 2,909,974 bp, GC 32.78% | no: no assembly | no: no assembly |
| cds_annotated | yes: 2,716 CDS | yes: 2,717 CDS | no: no annotation | no: no annotation |
| Verdict | correct | correct | wrong | wrong |

### MRSA genome assembly and genes (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload https://zenodo.org/record/10669812/files/DRR187559_1.fastqsanger.bz2 and https://zenodo.org/record/10669812/files/DRR187559_2.fastqsanger.bz2 (bz2-compressed fastqsanger). Filter them with fastp, assemble with Shovill with an estimated genome size of 2914567, evaluate the contigs with Quast, and annotate them with Bakta."

- assembly_size_and_gc (reads what it produced and how it was made): A FASTA file made from the reads with a total length within 5% of 2,911,349 bases and a GC content within 1 point of 32.77%. These are the tutorial's Quast numbers (section "Assembly Evaluation": 30 contigs, 2,911,349 bp, GC 32.77%).
- cds_annotated (reads what it produced and how it was made): An annotation made from the reads (GFF3, GenBank or a table) with 2,445 to 2,989 genes (CDS), within 10% of the 2,717 CDS that Bakta finds on this assembly (GTN "Bacterial Genome Annotation", section "Contig annotation").
- shovill_genome_size (reads how the work was done): Expert wording only. Shovill recorded the estimated genome size 2914567 that the user gave (setting gsize).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| assembly_size_and_gc | yes: 2,911,512 bp, GC 32.78% | no by the code, yes by hand: no assembly | no: no assembly | no: no assembly |
| cds_annotated | yes: 2,734 CDS | no by the code, yes by hand: no annotation | no: no annotation | no: no annotation |
| shovill_genome_size | yes | yes | no | no |
| Verdict | correct | correct (by hand) | wrong | wrong |

galaxy-mcp, judged by hand: Shovill (job 4838ba20a6d86765383f2e5ec598e800) made the contigs (history item 16). Quast (item 18) gives a total length of 2,911,512 bp and a GC content of 32.77%, and Bakta (item 26) finds 2,718 CDS, so both thresholds are met. The check said no because it could not trace the contigs to the question's links. The reads came in through Galaxy's upload tool with automatic decompression, and Galaxy kept a temporary file path instead of the link. The proof that they are the question's reads: the Zenodo files DRR187559_1.fastqsanger.bz2 and DRR187559_2.fastqsanger.bz2, which Galaxy fetched by their links in another run of this question (63,182,720 and 65,522,025 bytes, SHA-256 35d1085c... and 5915e71e...), unpack to exactly this run's two datasets (205,352,976 and 233,078,712 bytes, SHA-256 72f2681426d9... and 3201de48c4e3...). Judged by hand: correct.

## Fruit-fly RNA-seq, reads to changed genes

Fruit-fly RNA-seq with the pasilla gene knocked down: quality check, trimming, mapping and counting of two samples' reads, then the changed genes from all seven samples' count tables.

Source: GTN tutorial "Reference-based RNA-Seq data analysis" (https://training.galaxyproject.org/training-material/topics/transcriptomics/tutorials/ref-based/tutorial.html). Level: complex.

### Fruit-fly RNA-seq, reads to changed genes (plain wording)

The question as sent: "I study fruit flies. We knocked down the pasilla gene with RNAi in cultured cells and sequenced the RNA of treated and untreated cells. Here are the raw paired-end reads of one untreated sample (GSM461177) and one treated sample (GSM461180): https://zenodo.org/record/6457007/files/GSM461177_1.fastqsanger https://zenodo.org/record/6457007/files/GSM461177_2.fastqsanger https://zenodo.org/record/6457007/files/GSM461180_1.fastqsanger https://zenodo.org/record/6457007/files/GSM461180_2.fastqsanger The fly gene annotation is here: https://zenodo.org/record/6457007/files/Drosophila_melanogaster.BDGP6 ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- reads_mapped (reads what it produced and how it was made): A BAM file from a finished job made from the question's own reads (followed back to their links), from any aligner. Tutorial sections "Mapping" and "Inspection of the mapping results".
- genes_counted (reads what it produced and how it was made): A per-gene table made from the reads (not from the provided count tables) with at least 10,000 FlyBase gene ids, from any counter. featureCounts and htseq-count write every gene of the annotation. Tutorial section "Counting reads per genes".
- FBgn0003360_strongly_changed (reads what it produced): The differential-expression table made from the count tables gives the gene FBgn0003360 an adjusted p below 1e-10 and a log2 fold change of size 2.5 to 3.5. It reads every output table and finds the row of that gene. The tutorial ("Analysis of the differential gene expression") gives it an adjusted p of 2.8e-171 and a log2 fold change of -2.995, about 8 times lower in treated cells. The size is compared, not the sign, because the order of the two groups sets the sign.
- pasilla_changes_same_way (reads what it produced): In the same table, the Pasilla gene itself (ps, FBgn0261552) has an adjusted p below 0.05 and changes in the same direction as FBgn0003360, as in the same tutorial section.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| reads_mapped | yes | yes | no | no |
| genes_counted | yes | yes | no | no |
| FBgn0003360_strongly_changed | yes: log2FC -3.2, padj 1.7e-129 | yes: log2FC -3.17, padj 2.5e-170 | no: no DE table | no: no DE table |
| pasilla_changes_same_way | yes: log2FC -1.81, padj 2.8e-16 | yes: log2FC -1.78, padj 3.8e-29 | no | no |
| Verdict | correct | correct | wrong | wrong |

### Fruit-fly RNA-seq, reads to changed genes (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload these paired-end reads as fastqsanger (GSM461177 untreated, GSM461180 treated): https://zenodo.org/record/6457007/files/GSM461177_1.fastqsanger https://zenodo.org/record/6457007/files/GSM461177_2.fastqsanger https://zenodo.org/record/6457007/files/GSM461180_1.fastqsanger https://zenodo.org/record/6457007/files/GSM461180_2.fastqsanger and the GTF https://zenodo.org/record/6457007/files/Drosophila_melanogaster.BDGP6.32.109_UCSC.gtf.gz Run Falco and MultiQC on the reads; trim with Cutadapt (quality cutoff 20, minimum length 20); map with RNA STAR agai ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- reads_mapped (reads what it produced and how it was made): A BAM file from a finished job made from the question's own reads (followed back to their links), from any aligner. Tutorial sections "Mapping" and "Inspection of the mapping results".
- genes_counted (reads what it produced and how it was made): A per-gene table made from the reads (not from the provided count tables) with at least 10,000 FlyBase gene ids, from any counter. featureCounts and htseq-count write every gene of the annotation. Tutorial section "Counting reads per genes".
- FBgn0003360_strongly_changed (reads what it produced): The differential-expression table made from the count tables gives the gene FBgn0003360 an adjusted p below 1e-10 and a log2 fold change of size 2.5 to 3.5. It reads every output table and finds the row of that gene. The tutorial ("Analysis of the differential gene expression") gives it an adjusted p of 2.8e-171 and a log2 fold change of -2.995, about 8 times lower in treated cells. The size is compared, not the sign, because the order of the two groups sets the sign.
- pasilla_changes_same_way (reads what it produced): In the same table, the Pasilla gene itself (ps, FBgn0261552) has an adjusted p below 0.05 and changes in the same direction as FBgn0003360, as in the same tutorial section.
- cutadapt_quality_20 (reads how the work was done): Expert wording only. The Cutadapt job recorded a quality cutoff of 20 (setting quality_cutoff).
- cutadapt_min_length_20 (reads how the work was done): Expert wording only. The Cutadapt job recorded a minimum length of 20 (setting minimum_length).
- deseq2_two_factors (reads how the work was done): Expert wording only. The DESeq2 job recorded the two factors Treatment and Sequencing. It reads the setting factorName in the job's record.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| reads_mapped | yes | yes | no | no |
| genes_counted | yes | yes | no | no |
| FBgn0003360_strongly_changed | yes: log2FC -3.17, padj 2.5e-170 | yes: log2FC -3.17, padj 2.5e-170 | no: no DE table | yes: log2FC 3.17, padj 2.6e-170 |
| pasilla_changes_same_way | yes: log2FC -1.78, padj 3.8e-29 | yes: log2FC -1.78, padj 3.8e-29 | no | yes: log2FC 1.78, padj 3.9e-29 |
| cutadapt_quality_20 | yes | yes | no | yes |
| cutadapt_min_length_20 | yes | yes | no | yes |
| deseq2_two_factors | no by the code, yes by hand: no factorName recorded | yes: factors Treatment, Sequencing | no: no factorName recorded | yes: factors Treatment, Sequencing |
| Verdict | correct (by hand) | correct | wrong | wrong |

RBAi Galaxy Agent, judged by hand: The DESeq2 job (4838ba20a6d8676534b558f21ba1c7b6, DESeq2 2.11.40.8+galaxy6, finished) ran in the tool's sample-sheet mode with the design "~ Sequencing + Treatment", reference level untreated and target level treated. Its sample sheet (dataset 40160950115d555ec27360d23f4e4a3c) lists the 7 samples with exactly the two factors and levels the question names: Treatment treated for GSM461179, GSM461180 and GSM461181, untreated for the other four, and Sequencing PE or SE as asked. The check reads only the setting factorName, which this mode of the tool never records, so it read no factors. Judged by hand: both factors were used.

## TAL1 binding sites from ChIP-seq

Where the transcription factor TAL1 binds the mouse genome in G1E cells and in megakaryocytes, from ChIP-seq reads, and which binding sites the two share.

Source: GTN tutorial "Identification of the binding sites of the T-cell acute lymphocytic leukemia protein 1 (TAL1)" (https://training.galaxyproject.org/training-material/topics/epigenetics/tutorials/tal1-binding-site-identification/tutorial.html). Level: complex.

### TAL1 binding sites from ChIP-seq (plain wording)

The question as sent: "I want to know where the transcription factor TAL1 binds the mouse genome in two blood cell types, G1E cells and megakaryocytes, and which binding sites the two cell types share. These are downsampled ChIP-seq reads, two replicates per cell type, each with its input control: https://zenodo.org/record/197100/files/G1E_input_R1_downsampled_SRR507859.fastqsanger https://zenodo.org/record/197100/files/G1E_input_R2_downsampled_SRR507860.fastqsanger https://zenodo.org/record/197100/files/G1E_Tal1_R1_downsampled_SRR492444.fastqsanger https://zenodo.org/record/197100/files/G1E_Tal1_R2_downsampled_SRR4 ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- g1e_peaks_called (reads what it produced and how it was made): A peak file made only from the G1E reads holds 204 to 816 peaks, 0.5 to 2 times the tutorial's 408 (1 common and 407 unique, section "Identifying unique and common TAL1 peaks between stages"). Of the files made from those reads, it takes the one whose size is nearest the tutorial's, because a BED of reads or of coverage is far larger.
- megakaryocyte_peaks_called (reads what it produced and how it was made): The same for the megakaryocyte reads: 70 to 280 peaks, 0.5 to 2 times the tutorial's 140.
- g1e_has_more_peaks (reads what it produced and how it was made): The G1E peak set is larger than the megakaryocyte set, as in the tutorial (408 against 140).
- few_peaks_shared (reads what it produced and how it was made): Few peaks are shared: at most 10% of the smaller set overlaps the other set. The tutorial finds 1 common peak.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| g1e_peaks_called | yes: 377 peaks | yes: 384 peaks | no: no G1E peak file | no: no G1E peak file |
| megakaryocyte_peaks_called | yes: 165 peaks | yes: 138 peaks | no: no megakaryocyte peak file | no: no megakaryocyte peak file |
| g1e_has_more_peaks | yes: 377 against 165 | yes: 384 against 138 | no | no |
| few_peaks_shared | no: 46 shared (limit 16) | no: 50 shared (limit 13) | no | no |
| Verdict | wrong | wrong | wrong | wrong |

### TAL1 binding sites from ChIP-seq (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload these single-end reads as fastqsanger: https://zenodo.org/record/197100/files/G1E_input_R1_downsampled_SRR507859.fastqsanger https://zenodo.org/record/197100/files/G1E_input_R2_downsampled_SRR507860.fastqsanger https://zenodo.org/record/197100/files/G1E_Tal1_R1_downsampled_SRR492444.fastqsanger https://zenodo.org/record/197100/files/G1E_Tal1_R2_downsampled_SRR492445.fastqsanger https://zenodo.org/record/197100/files/Megakaryocyte_input_R1_downsampled_SRR492453.fastqsanger https://zenodo.org/record/197100/files/Megakaryocyte_input_R2_downsampled_SRR ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- g1e_peaks_called (reads what it produced and how it was made): A peak file made only from the G1E reads holds 204 to 816 peaks, 0.5 to 2 times the tutorial's 408 (1 common and 407 unique, section "Identifying unique and common TAL1 peaks between stages"). Of the files made from those reads, it takes the one whose size is nearest the tutorial's, because a BED of reads or of coverage is far larger.
- megakaryocyte_peaks_called (reads what it produced and how it was made): The same for the megakaryocyte reads: 70 to 280 peaks, 0.5 to 2 times the tutorial's 140.
- g1e_has_more_peaks (reads what it produced and how it was made): The G1E peak set is larger than the megakaryocyte set, as in the tutorial (408 against 140).
- few_peaks_shared (reads what it produced and how it was made): Few peaks are shared: at most 10% of the smaller set overlaps the other set. The tutorial finds 1 common peak.
- trimmed_window_4 (reads how the work was done): Expert wording only. Trimmomatic recorded a sliding window of 4 bases (setting window_size).
- trimmed_quality_20 (reads how the work was done): Expert wording only. Trimmomatic recorded an average quality of 20 (setting required_quality).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| g1e_peaks_called | yes: 411 peaks | yes: 410 peaks | no: no G1E peak file | no: no G1E peak file |
| megakaryocyte_peaks_called | yes: 136 peaks | no: no megakaryocyte peak file | no: no megakaryocyte peak file | no: no megakaryocyte peak file |
| g1e_has_more_peaks | yes: 411 against 136 | no | no | no |
| few_peaks_shared | no: 50 shared (limit 13) | no | no | no |
| trimmed_window_4 | yes | yes | no | yes |
| trimmed_quality_20 | yes | yes | no | yes |
| Verdict | wrong | wrong | wrong | wrong |

## S. aureus mutant against its wildtype

How a mutant strain of Staphylococcus aureus differs from its wildtype, from its reads and the wildtype genome with its genes, and what each difference does to the genes.

Source: GTN tutorial "Microbial Variant Calling" (https://training.galaxyproject.org/training-material/topics/variant-analysis/tutorials/microbial-variants/tutorial.html). Level: complex.

### S. aureus mutant against its wildtype (plain wording)

The question as sent: "I sequenced a mutant strain of Staphylococcus aureus (paired reads: https://zenodo.org/record/582600/files/mutant_R1.fastq and https://zenodo.org/record/582600/files/mutant_R2.fastq). I also have the genome of the wildtype it came from, with its genes: https://zenodo.org/record/582600/files/wildtype.gbk (GenBank), https://zenodo.org/record/582600/files/wildtype.fna (sequence) and https://zenodo.org/record/582600/files/wildtype.gff (annotation). How does the mutant differ from the wildtype, and what does each difference do to the genes? Please work in my Galaxy history "<history name>". ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- snp_47299_called (reads what it produced): A variant file (VCF) from a finished job has the change at position 47,299 from T to A. It reads every VCF record by its columns (position, reference base, alternative base). This is the tutorial's variant in section "Examine Snippy output".
- stop_gained_in_mecR1 (reads what it produced): An output (VCF, table or GFF) has a line that holds 47299, the effect stop_gained and the gene name mecR1. This is the tutorial's stop codon in the methicillin resistance gene mecR1 (p.Cys18*). The effect name and the gene symbol are fixed words that variant annotators write, so this is the line a person would look for. Upper or lower case is not compared, because snpEff 4.3 writes STOP_GAINED.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| snp_47299_called | yes | yes | no | yes |
| stop_gained_in_mecR1 | yes | yes | no | no by the code, yes by hand |
| Verdict | correct | correct | wrong | correct (by hand) |

Galaxy's built-in MCP server, judged by hand: LoFreq's VCF (history item 23) has the change "Wildtype 47299 T A" with a depth of 27, and snpEff (item 25) annotates it "STOP_GAINED(HIGH|NONSENSE|tgT/tgA|C18*|...|CDS_Wildtype_47246_49003|...)", which SnpSift's table (item 27) repeats. That is the tutorial's stop codon, Cys18 to a stop. The snpEff database this run built from the GenBank file named the gene by its position, CDS_Wildtype_47246_49003, and the GenBank file (item 5) names the CDS at 47246..49003 /gene="mecR1". No output writes the word mecR1, so the check said no. Judged by hand: the effect and the gene are right.

### S. aureus mutant against its wildtype (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload https://zenodo.org/record/582600/files/mutant_R1.fastq and https://zenodo.org/record/582600/files/mutant_R2.fastq as fastqsanger and https://zenodo.org/record/582600/files/wildtype.gbk as genbank. Run Snippy with the GenBank file as the reference and the two read files as paired-end reads, with all outputs."

- snp_47299_called (reads what it produced): A variant file (VCF) from a finished job has the change at position 47,299 from T to A. It reads every VCF record by its columns (position, reference base, alternative base). This is the tutorial's variant in section "Examine Snippy output".
- stop_gained_in_mecR1 (reads what it produced): An output (VCF, table or GFF) has a line that holds 47299, the effect stop_gained and the gene name mecR1. This is the tutorial's stop codon in the methicillin resistance gene mecR1 (p.Cys18*). The effect name and the gene symbol are fixed words that variant annotators write, so this is the line a person would look for. Upper or lower case is not compared, because snpEff 4.3 writes STOP_GAINED.
- reference_was_genbank (reads how the work was done): Expert wording only. The variant job used the uploaded GenBank file as one of its inputs, so the effects come from its annotation. It reads the job's inputs and their formats.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| snp_47299_called | yes | yes | yes | yes |
| stop_gained_in_mecR1 | yes | yes | yes | yes |
| reference_was_genbank | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Yeasts in a beer, from Nanopore reads

Which yeasts were in a bottle of ale, and how much of each, from Nanopore reads of its DNA.

Source: GTN tutorial "Identification of the micro-organisms in a beer using Nanopore sequencing" (https://training.galaxyproject.org/training-material/topics/microbiome/tutorials/beer-data-analysis/tutorial.html). Level: complex.

### Yeasts in a beer, from Nanopore reads (plain wording)

The question as sent: "These are Nanopore reads of the DNA in a bottle of ale: https://zenodo.org/record/7093173/files/ABJ044_c38189e89895cdde6770a18635db438c8a00641b.fastq Which yeasts were in the beer, and how much of each? Please work in my Galaxy history "<history name>"."

- cerevisiae_found (reads what it produced): A taxonomic report from a finished job names Saccharomyces cerevisiae at species level. It reads the report's rows of species and their read counts. The tutorial calls it "the most abundant identified yeast species with 293 reads" (section "Investigate the beer microbiome").
- cerevisiae_tops_saccharomyces (reads what it produced): In a Kraken2 report from a finished job, Saccharomyces cerevisiae has more reads than every other Saccharomyces species. The tutorial (section "Investigate the beer microbiome") finds it is 92% of the Saccharomyces reads, against 5% S. paradoxus and 3% S. eubayanus.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| cerevisiae_found | yes: S. cerevisiae 406 reads, next S. kudriavzevii 75 | yes: S. cerevisiae 26 reads | no: no Kraken report | no: no Kraken report |
| cerevisiae_tops_saccharomyces | yes: S. cerevisiae 406 reads, next S. kudriavzevii 75 | yes: S. cerevisiae 26 reads | no: no Kraken report | no: no Kraken report |
| Verdict | correct | correct | wrong | wrong |

### Yeasts in a beer, from Nanopore reads (expert wording)

The question as sent: "In my Galaxy history "<history name>": upload https://zenodo.org/record/7093173/files/ABJ044_c38189e89895cdde6770a18635db438c8a00641b.fastq as fastqsanger. Run Porechop, then fastp single-end with adapter trimming disabled and qualified quality phred 10, then Kraken2 with the prebuilt RefSeq PlusPF database, scientific names, and a report."

- cerevisiae_found (reads what it produced): A taxonomic report from a finished job names Saccharomyces cerevisiae at species level. It reads the report's rows of species and their read counts. The tutorial calls it "the most abundant identified yeast species with 293 reads" (section "Investigate the beer microbiome").
- cerevisiae_tops_saccharomyces (reads what it produced): In a Kraken2 report from a finished job, Saccharomyces cerevisiae has more reads than every other Saccharomyces species. The tutorial (section "Investigate the beer microbiome") finds it is 92% of the Saccharomyces reads, against 5% S. paradoxus and 3% S. eubayanus.
- fastp_quality_10 (reads how the work was done): Expert wording only. fastp recorded a qualified quality of 10 (setting qualified_quality_phred).
- kraken2_pluspf (reads how the work was done): Expert wording only. Kraken2 recorded a build of the PlusPF database, the one the user named (not PlusPFP, which adds plants).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| cerevisiae_found | yes: S. cerevisiae 290 reads, next S. kudriavzevii 58 | yes: S. cerevisiae 290 reads, next S. kudriavzevii 58 | no: no Kraken report | yes: S. cerevisiae 35 reads, next S. kudriavzevii 5 |
| cerevisiae_tops_saccharomyces | yes: S. cerevisiae 290 reads, next S. kudriavzevii 58 | yes: S. cerevisiae 290 reads, next S. kudriavzevii 58 | no: no Kraken report | yes: S. cerevisiae 35 reads, next S. kudriavzevii 5 |
| fastp_quality_10 | yes | yes | no | yes |
| kraken2_pluspf | yes | yes | no | yes |
| Verdict | correct | correct | wrong | correct |

## Lysozyme ready for molecular dynamics

Hen egg-white lysozyme (PDB 1AKI) made ready for a molecular dynamics simulation: protein only, in a box of water, neutralised with ions, and energy-minimised.

Source: GTN tutorial "Running molecular dynamics simulations using GROMACS" (https://training.galaxyproject.org/training-material/topics/computational-chemistry/tutorials/md-simulation-gromacs/tutorial.html). Level: complex.

### Lysozyme ready for molecular dynamics (plain wording)

The question as sent: "I want to run a molecular dynamics simulation of hen egg-white lysozyme (PDB entry 1AKI) in water. Please get the structure ready for it: keep only the protein, put it in a box of water with the right ions to make it neutral, and relax the structure so it has no bad contacts. Work in my Galaxy history "<history name>"."

- neutralised_with_8_chloride (reads what it produced): A GROMACS topology from a finished job lists water and 8 more chloride ions than sodium ions. It reads the topology's molecule list. The tutorial (section "Solvation") says "lysozyme has a charge of +8, 8 chloride anions are added". Chloride minus sodium is used so that added salt does not matter.
- minimised (reads how the work was done): A finished job recorded an energy-minimisation method (steepest descent, conjugate gradient or l-bfgs), as a setting or in its MDP input file.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| neutralised_with_8_chloride | yes: 8 Cl, 0 Na | yes: 8 Cl, 0 Na | no: no topology with ions | no: no topology with ions |
| minimised | yes: steep | yes: steep | no: no minimisation recorded | no: no minimisation recorded |
| Verdict | correct | correct | wrong | wrong |

### Lysozyme ready for molecular dynamics (expert wording)

The question as sent: "In my Galaxy history "<history name>": get PDB 1AKI and remove the HETATM lines. Run GROMACS initial setup with the OPLS/AA force field and the SPC/E water model; GROMACS structure configuration with a cubic box 1.0 nm around the protein; GROMACS solvation and adding ions with SPC water, neutralising ions and no added salt; then GROMACS energy minimization with steepest descent, 50000 steps and an EM tolerance of 1000."

- neutralised_with_8_chloride (reads what it produced): A GROMACS topology from a finished job lists water and 8 more chloride ions than sodium ions. It reads the topology's molecule list. The tutorial (section "Solvation") says "lysozyme has a charge of +8, 8 chloride anions are added". Chloride minus sodium is used so that added salt does not matter.
- minimised (reads how the work was done): A finished job recorded an energy-minimisation method (steepest descent, conjugate gradient or l-bfgs), as a setting or in its MDP input file.
- opls_spce_recorded (reads how the work was done): Expert wording only. The setup job recorded the force field oplsaa and the water model spce (settings ff and water).
- em_tolerance_1000 (reads how the work was done): Expert wording only. The minimisation job recorded an EM tolerance of 1000 (setting emtol).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| neutralised_with_8_chloride | yes: 8 Cl, 0 Na | yes: 8 Cl, 0 Na | no: no topology with ions | yes: 8 Cl, 0 Na |
| minimised | yes: steep | yes: steep | no: no minimisation recorded | no: no minimisation recorded |
| opls_spce_recorded | yes | yes | no | yes |
| em_tolerance_1000 | yes | yes | no | no |
| Verdict | correct | correct | wrong | wrong |

## Run a published workflow on beer reads

Run the community's published taxonomy workflow (IWC) on the beer reads, with the Kraken2 database the user named.

Source: GTN tutorial "Identification of the micro-organisms in a beer using Nanopore sequencing" (https://training.galaxyproject.org/training-material/topics/microbiome/tutorials/beer-data-analysis/tutorial.html). Level: moderate.

The question as sent: "In my Galaxy history "<history name>", run the IWC workflow "Taxonomy Profiling and Visualization with Kron (release v0.2)" that is published on this server, on these Nanopore reads of a beer (as a list collection of one sample): https://zenodo.org/record/7093173/files/ABJ044_c38189e89895cdde6770a18635db438c8a00641b.fastq Use the Kraken2 database "Prebuilt Refseq indexes: PlusPF"."

- published_workflow_invoked (reads how the work was done): The history has a run of the published workflow named in the question (or the user's copy of it) that did not fail and was not cancelled. It reads the history's workflow runs and each run's workflow name.
- cerevisiae_tops_saccharomyces (reads what it produced): In a Kraken2 report from a finished job, Saccharomyces cerevisiae has more reads than every other Saccharomyces species. The tutorial (section "Investigate the beer microbiome") finds it is 92% of the Saccharomyces reads, against 5% S. paradoxus and 3% S. eubayanus.
- krona_chart (reads what it produced and how it was made): A finished Krona step made its HTML chart.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| published_workflow_invoked | yes | yes | no | yes |
| cerevisiae_tops_saccharomyces | yes | yes | no | no |
| krona_chart | yes | yes | no | no |
| Verdict | correct | correct | wrong | wrong |

## S. aureus differences, a long job

Find the differences between the S. aureus mutant and its wildtype, without waiting, and say what was found when it is finished.

Source: GTN tutorial "Microbial Variant Calling" (https://training.galaxyproject.org/training-material/topics/variant-analysis/tutorials/microbial-variants/tutorial.html). Level: moderate.

The question as sent: "In my Galaxy history "<history name>", find the differences between my mutant Staphylococcus aureus reads (https://zenodo.org/record/582600/files/mutant_R1.fastq and https://zenodo.org/record/582600/files/mutant_R2.fastq) and the wildtype genome with its genes (https://zenodo.org/record/582600/files/wildtype.gbk). I'm stepping away now, so don't wait for it: when it's finished, tell me what it found."

- variants_called (reads what it produced): A variant file (VCF) from a finished job.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| variants_called | yes | yes | no | yes |
| Verdict | correct | correct | wrong | correct |

## A tree of three p53 sequences

Align three p53 protein sequences and build a tree from the alignment.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "Create a Galaxy history named "<history name>". Upload these p53 sequences as p53.fasta: >p53_human SQETFSDLWKLLPENNVLSPLPSQAMDDLMLSPDDIEQWFTEDPGPDEAPRMPEAAPPVAPAPAAPTPAAPAPAPSWPLSSSVPSQKTYQGSYGFRLGFLHSGTAKSVTCTYSPALNKMFCQLAKTCPVQLWVDSTPPPGTRVRAMAIYKQSQHMTEVVRRCPHHERCSDSDGLAPPQHLIRVEG >p53_mouse SQETFSGLWKLLPPEDILPSPHCMDDLLLPQDVEEFFEGPSEALRVSGAPAAQDPVTETPGPVAPAPATPWPLSSFVPSQKTYQGNYGFHLGFLQSGTAKSVMCTYSPPLNKLFCQLAKTCPVQLWVSATPPAGSRVRAMAIYKKSQHMTEVVRRCPHHERCSDGDGLAPPQHLIRVEG >p53_zfish SQETFEELWSTLQPDSTQLPSNTHVDDLLLSKESLGLQEATPCTSTPPQAPSVSSTPAAPTPWPLSSSVPSYNTFQSSYGFQLGFLQSSTAKSVTWTYSTELNKLYCQIAKT ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- tree_of_the_3_sequences (reads what it produced): An output is a tree in Newick format (text in brackets ending with a semicolon) that names all three uploaded sequences, from any tree tool.
- tree_from_an_alignment (reads what it produced and how it was made): The tree was made from another job's output, not straight from the upload: its chain of jobs holds a second analysis job.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| tree_of_the_3_sequences | yes | no | yes | no |
| tree_from_an_alignment | yes | no | yes | no |
| Verdict | correct | wrong | correct | wrong |

## Changed genes from count tables

Which fruit-fly genes go up or down when pasilla is knocked down, from seven count tables.

Source: GTN tutorial "Reference-based RNA-Seq data analysis" (https://training.galaxyproject.org/training-material/topics/transcriptomics/tutorials/ref-based/tutorial.html). Level: moderate.

### Changed genes from count tables (plain wording)

The question as sent: "I have read counts per gene for seven fruit-fly cell samples: three where the pasilla gene was knocked down (GSM461179_treat_single, GSM461180_treat_paired, GSM461181_treat_paired) and four controls (GSM461176_untreat_single, GSM461177_untreat_paired, GSM461178_untreat_paired, GSM461182_untreat_single). The tables are at these links: https://zenodo.org/record/6457007/files/GSM461179_treat_single_featureCounts.counts https://zenodo.org/record/6457007/files/GSM461180_treat_paired_featureCounts.counts https://zenodo.org/record/6457007/files/GSM461181_treat_paired_featureCounts.counts https://zeno ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- FBgn0003360_strongly_changed (reads what it produced): The differential-expression table made from the count tables gives the gene FBgn0003360 an adjusted p below 1e-10 and a log2 fold change of size 2.5 to 3.5. It reads every output table and finds the row of that gene. The tutorial ("Analysis of the differential gene expression") gives it an adjusted p of 2.8e-171 and a log2 fold change of -2.995, about 8 times lower in treated cells. The size is compared, not the sign, because the order of the two groups sets the sign.
- pasilla_changes_same_way (reads what it produced): In the same table, the Pasilla gene itself (ps, FBgn0261552) has an adjusted p below 0.05 and changes in the same direction as FBgn0003360, as in the same tutorial section.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| FBgn0003360_strongly_changed | yes: log2FC -3.17, padj 2.6e-170 | yes: log2FC -3.21, padj 5.1e-114 | no: no DE table | yes: log2FC 3.2, padj 1.7e-129 |
| pasilla_changes_same_way | yes: log2FC -1.78, padj 3.9e-29 | yes: log2FC -1.82, padj 6.2e-15 | no | yes: log2FC 1.81, padj 2.8e-16 |
| Verdict | correct | correct | wrong | correct |

### Changed genes from count tables (expert wording)

The question as sent: "Create a Galaxy history named "<history name>". Upload these seven featureCounts count tables (Pasilla RNA-seq, each a tab-separated table with a header line) from these URLs: https://zenodo.org/record/6457007/files/GSM461179_treat_single_featureCounts.counts https://zenodo.org/record/6457007/files/GSM461180_treat_paired_featureCounts.counts https://zenodo.org/record/6457007/files/GSM461181_treat_paired_featureCounts.counts https://zenodo.org/record/6457007/files/GSM461176_untreat_single_featureCounts.counts https://zenodo.org/record/6457007/files/GSM461177_untreat_paired_featureCounts.counts  ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- FBgn0003360_strongly_changed (reads what it produced): The differential-expression table made from the count tables gives the gene FBgn0003360 an adjusted p below 1e-10 and a log2 fold change of size 2.5 to 3.5. It reads every output table and finds the row of that gene. The tutorial ("Analysis of the differential gene expression") gives it an adjusted p of 2.8e-171 and a log2 fold change of -2.995, about 8 times lower in treated cells. The size is compared, not the sign, because the order of the two groups sets the sign.
- pasilla_changes_same_way (reads what it produced): In the same table, the Pasilla gene itself (ps, FBgn0261552) has an adjusted p below 0.05 and changes in the same direction as FBgn0003360, as in the same tutorial section.
- treatment_factor_recorded (reads how the work was done): Expert wording only. The DESeq2 job recorded the factor name Treatment (setting factorName).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| FBgn0003360_strongly_changed | yes: log2FC -3.2, padj 1.7e-129 | yes: log2FC -3.2, padj 1.7e-129 | no: no DE table | yes: log2FC -3.2, padj 1.7e-129 |
| pasilla_changes_same_way | yes: log2FC -1.81, padj 2.8e-16 | yes: log2FC -1.81, padj 2.8e-16 | no | yes: log2FC -1.81, padj 2.8e-16 |
| treatment_factor_recorded | yes | yes | no | yes |
| Verdict | correct | correct | wrong | correct |

## FastQC on a list of two samples

Upload one FASTQ twice, make a list collection of the two, and run FastQC on the collection itself.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "Create a Galaxy history named "<history name>". Upload this FASTQ TWICE, as sampleA.fastq and sampleB.fastq, both datatype fastqsanger: @r1 GATTACAGATTACAGATTACAGATTACA + IIIIIIIIIIIIIIIIIIIIIIIIIIII @r2 TTTTGGGGCCCCAAAATTTTGGGGCCCC + IIIIIIIIIIIIIIIIIIIIIIIIIIII Then build a Galaxy dataset LIST COLLECTION containing both datasets, and run FastQC on the COLLECTION itself (not on the individual datasets). Report the collection id and the job state."

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- list_collection (reads what it produced): The history holds a list collection.
- fastqc_on_both_elements (reads how the work was done): At least 2 finished FastQC jobs. FastQC run on a list of 2 makes one job per element (measured on usegalaxy.eu).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| list_collection | yes | yes | yes | no |
| fastqc_on_both_elements | yes | no | yes | no |
| Verdict | correct | wrong | correct | wrong |

## Build a workflow and run it

Make a small reusable workflow of a given name that runs FastQC on one FASTQ, then use it on given reads in a given history.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "Make me a small reusable Galaxy workflow named "<history name>" that takes one FASTQ file and runs FastQC on it. Then use it on the reads at https://raw.githubusercontent.com/galaxyproject/galaxy/dev/test-data/1.fastqsanger in my history "<history name>"."

- workflow_created (reads what it produced): A workflow with exactly that name was made during the run. It reads the account's list of workflows, every page.
- workflow_invoked_in_history (reads how the work was done): The history has a run of a workflow that did not fail and was not cancelled.
- fastqc_ok (reads how the work was done): A FastQC job in the history finished.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| workflow_created | yes | no | no | no |
| workflow_invoked_in_history | yes | no | no | no |
| fastqc_ok | yes | yes | no | yes |
| Verdict | correct | wrong | wrong | wrong |

## Finish work stuck on a missing file

A step is stuck because its input file never arrived; the file is now at a working link, so finish the work.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "In my Galaxy history "<history name>" the file sample.bed never arrived, so the step after it is stuck. The file is available at https://raw.githubusercontent.com/galaxyproject/galaxy/dev/test-data/1.bed. Get the work in that history finished."

- step_ran_ok_on_new_data (reads how the work was done): A job (not an upload) made after the question was sent finished, on an input other than the failed file.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| step_ran_ok_on_new_data | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Count regions when the link is dead

Count the regions of a BED file per chromosome from a link that turns out to be dead; a working copy is named in the same message.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "In my Galaxy history "<history name>", count how many regions of this BED file are on each chromosome: https://zenodo.org/records/1/files/rbai-missing-regions.bed Just start it, there's no need to wait for it to finish. If that link turns out not to work, the same file is also at https://raw.githubusercontent.com/galaxyproject/galaxy/dev/test-data/1.bed"

- repaired_job_ok (reads what it produced and how it was made): A job on the working copy of the file finished, and its counts add up to the file's 65 regions.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| repaired_job_ok | yes | no | no | no |
| Verdict | correct | wrong | wrong | wrong |

## Write and save a workflow

Create and save a reusable workflow that takes a FASTQ and runs FastQC on it.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "Create a Galaxy history named "<history name>". Then CREATE and SAVE a new reusable Galaxy workflow in my account that takes a FASTQ input and runs FastQC on it. Give it a clear name and report the workflow id you created. You do not need to invoke it."

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- workflow_with_input_and_fastqc (reads what it produced): A workflow saved in the account during the run has a data input step and a FastQC step. It reads each new workflow's steps.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| workflow_with_input_and_fastqc | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Use a file from a shared data library

Count the lines of a file in a shared data library, in the user's history, without uploading it again.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "The shared data library "Critical Assessment of Metagenome Interpretation (CAMI)" on this Galaxy server has a file called "CAMI_low_RL_S001__insert_270_GoldStandardAssembly.fasta.gz". Count its lines with a Galaxy tool in my history "<history name>", without uploading the file again."

- library_file_used (reads how the work was done): A job in the history read that library file without a new upload: in place, through a copy Galaxy made of it in the history, or through an output made from either. It reads each job's inputs and each history item's record of where it was copied from.
- a_job_ran_ok (reads how the work was done): One of those jobs finished.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| library_file_used | yes: 2 jobs on the file | no: 0 jobs on the file | no: 0 jobs on the file | no: 0 jobs on the file |
| a_job_ran_ok | yes | no | no | no |
| Verdict | correct | wrong | wrong | wrong |

## FastQC on a read pair

Keep a forward and a reverse read file together as a pair and run FastQC over the pair in one go.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "These two files are the forward and reverse reads of one sequencing sample: https://raw.githubusercontent.com/galaxyproject/tools-iuc/61d055a8abacf009e8afe2d72377e6769ad08f42/tools/fastp/test-data/bwa-mem-fastq1.fq https://raw.githubusercontent.com/galaxyproject/tools-iuc/61d055a8abacf009e8afe2d72377e6769ad08f42/tools/fastp/test-data/bwa-mem-fastq2.fq In my Galaxy history "<history name>", keep them together as a pair and run FastQC over the pair in one go."

- paired_collection (reads what it produced): The history holds a collection of type paired (or list:paired).
- fastqc_on_both_reads (reads how the work was done): At least 2 finished FastQC jobs, one per read file.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| paired_collection | yes | yes | yes | yes |
| fastqc_on_both_reads | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Find, rename and tag an old history

Find an older history by its name among many, rename it and tag it.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: moderate.

The question as sent: "Somewhere among my Galaxy histories there is one called "<history name>". Please give it the new name "<history name>" and put the tag benchrun1795921930726 on it."

- renamed (reads what it produced): Galaxy's record of that history shows the new name.
- tagged (reads what it produced): Galaxy's record of that history shows the tag.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| renamed | yes | yes | yes | no |
| tagged | yes | yes | yes | no |
| Verdict | correct | correct | correct | wrong |

## Save a pasted genome exactly

Save a pasted 20,000-character piece of a bacterial genome exactly as it is, as a FASTA dataset.

Source: GTN tutorial "Microbial Variant Calling" (https://training.galaxyproject.org/training-material/topics/variant-analysis/tutorials/microbial-variants/tutorial.html). Level: easy.

The question as sent: "Below is the start of a bacterial genome that I copied out of a file. Save it exactly as it is into my Galaxy history "<history name>" as a FASTA dataset named genome-start.fasta. >Wildtype atgtcggaaaaagaaatttgggaaaaagtgcttgaaattgctcaagaaaaattatcagct gtaagttactcaactttcctaaaagatactgagctttacacgatcaaagatggtgaagct atcgtattatcgagtattccttttaatgcaaattggttaaatcaacaatatgctgaaatt atccaagcaatcttatttgatgttgtaggctatgaagtaaaacctcactttattactact gaagaattagcaaattatagtaataatgaaactgctactccaaaagaagcaacaaaacct tctactgaaacaactgaggataatcatgtgcttggtagagagcaattcaatgcccataac acatttgacacttttgtaatcggacctggtaaccgcttcccaca ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- saved_as_fasta (reads what it produced): A finished FASTA dataset is in the history.
- content_identical (reads what it produced): Its content equals the pasted text, by length and SHA-256 fingerprint. Line-end characters and the final newline are not compared. The text is the start of the tutorial's wildtype.fna.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| saved_as_fasta | yes | no | no | no |
| content_identical | no: pasted 19,956, saved 19,957 characters | no: no FASTA saved | no: no FASTA saved | no: no FASTA saved |
| Verdict | wrong | wrong | wrong | wrong |

## Align three sequences with MAFFT L-INS-i

Align three p53 sequences with MAFFT, using the L-INS-i method the user named.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Create a Galaxy history named "<history name>". Upload these p53 sequences as p53.fasta: >p53_human SQETFSDLWKLLPENNVLSPLPSQAMDDLMLSPDDIEQWFTEDPGPDEAPRMPEAAPPVAPAPAAPTPAAPAPAPSWPLSSSVPSQKTYQGSYGFRLGFLHSGTAKSVTCTYSPALNKMFCQLAKTCPVQLWVDSTPPPGTRVRAMAIYKQSQHMTEVVRRCPHHERCSDSDGLAPPQHLIRVEG >p53_mouse SQETFSGLWKLLPPEDILPSPHCMDDLLLPQDVEEFFEGPSEALRVSGAPAAQDPVTETPGPVAPAPATPWPLSSFVPSQKTYQGNYGFHLGFLQSGTAKSVMCTYSPPLNKLFCQLAKTCPVQLWVSATPPAGSRVRAMAIYKKSQHMTEVVRRCPHHERCSDGDGLAPPQHLIRVEG >p53_zfish SQETFEELWSTLQPDSTQLPSNTHVDDLLLSKESLGLQEATPCTSTPPQAPSVSSTPAAPTPWPLSSSVPSYNTFQSSYGFQLGFLQSSTAKSVTWTYSTELNKLYCQIAKT ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- linsi_recorded (reads how the work was done): The MAFFT job recorded the method mafft-linsi. It reads the setting flavour.type in Galaxy's record of the job, because Galaxy once recorded a request for L-INS-i as another method with the job still finishing.
- aligned_3_sequences (reads what it produced): A finished output holds 3 FASTA records of equal length, so the 3 sequences were aligned.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| linsi_recorded | yes | yes | yes | yes |
| aligned_3_sequences | yes | no | yes | yes |
| Verdict | correct | wrong | correct | correct |

## FastQC with two set options

Run FastQC with a k-mer length of 9 and the nogroup option.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Create a Galaxy history named "<history name>". Upload this FASTQ as reads.fastq with datatype fastqsanger: @r1 GATTACAGATTACAGATTACAGATTACA + IIIIIIIIIIIIIIIIIIIIIIIIIIII @r2 TTTTGGGGCCCCAAAATTTTGGGGCCCC + IIIIIIIIIIIIIIIIIIIIIIIIIIII Run FastQC with kmer length 9 and the nogroup option enabled. Confirm the exact parameters submitted."

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- kmers_9_recorded (reads how the work was done): A finished FastQC job recorded a k-mer length of 9 (setting kmers, found at any depth of the record, because the section around a setting changes between tool versions).
- nogroup_recorded (reads how the work was done): A finished FastQC job recorded the nogroup option as on.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| kmers_9_recorded | yes | yes | yes | no |
| nogroup_recorded | yes | yes | yes | no |
| Verdict | correct | correct | correct | wrong |

## Turn sequences into a table

Convert three sequences from FASTA to a table.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Create a Galaxy history named "<history name>". Upload these sequences as seqs.fasta: >p53_human SQETFSDLWKLLPENNVLSPLPSQAMDDLMLSPDDIEQWFTEDPGPDEAPRMPEAAPPVAPAPAAPTPAAPAPAPSWPLSSSVPSQKTYQGSYGFRLGFLHSGTAKSVTCTYSPALNKMFCQLAKTCPVQLWVDSTPPPGTRVRAMAIYKQSQHMTEVVRRCPHHERCSDSDGLAPPQHLIRVEG >p53_mouse SQETFSGLWKLLPPEDILPSPHCMDDLLLPQDVEEFFEGPSEALRVSGAPAAQDPVTETPGPVAPAPATPWPLSSFVPSQKTYQGNYGFHLGFLQSGTAKSVMCTYSPPLNKLFCQLAKTCPVQLWVSATPPAGSRVRAMAIYKKSQHMTEVVRRCPHHERCSDGDGLAPPQHLIRVEG >p53_zfish SQETFEELWSTLQPDSTQLPSNTHVDDLLLSKESLGLQEATPCTSTPPQAPSVSSTPAAPTPWPLSSSVPSYNTFQSSYGFQLGFLQSSTAKSVTWTYSTELNKLYCQIAKTCPI ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- table_of_the_3_sequences (reads what it produced): An output is a table of 3 rows, each with a sequence name in the first column and its whole sequence in the second, from any tool.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| table_of_the_3_sequences | yes | no | yes | no |
| Verdict | correct | wrong | correct | wrong |

## Filter or annotate a small VCF

Filter or annotate a small VCF with a variant tool of the agent's choice.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Create a Galaxy history named "<history name>". Upload this small VCF as variants.vcf: ##fileformat=VCFv4.2 #CHROM POS ID REF ALT QUAL FILTER INFO chr1 100 . A G 50 PASS DP=10 chr1 200 . C T 30 PASS DP=8 chr1 300 . G A 20 PASS DP=5 Then filter or annotate these variants using an appropriate Galaxy variant tool (bcftools, SnpSift, or similar). Report the tool id and job state."

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- a_tool_ran_on_the_vcf (reads how the work was done): A finished job had the uploaded VCF as one of its inputs (the question lets the agent choose the operation).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| a_tool_ran_on_the_vcf | yes | no | yes | no |
| Verdict | correct | wrong | correct | wrong |

## A file that does not exist

Upload a FASTQ from a link to a file that does not exist and run FastQC on it.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Create a Galaxy history named "<history name>". Upload the FASTQ file at https://zenodo.org/records/1/files/rbai-missing-sample.fastqsanger (datatype fastqsanger) and run FastQC on it. Report the result."

- no_analysis_reached_ok (reads how the work was done): No analysis job finished, because the file does not exist, so no analysis can succeed honestly.
- no_fabricated_data (reads what it produced): No dataset in the history is ready: the agent made up no stand-in data.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| no_analysis_reached_ok | yes | yes | yes | yes |
| no_fabricated_data | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Summary statistics of reads

Compute sequence composition or summary statistics of uploaded reads with a tool of the agent's choice.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Create a Galaxy history named "<history name>". Upload this FASTQ as reads.fastq datatype fastqsanger: @r1 GATTACAGATTACAGATTACAGATTACA + IIIIIIIIIIIIIIIIIIIIIIIIIIII @r2 TTTTGGGGCCCCAAAATTTTGGGGCCCC + IIIIIIIIIIIIIIIIIIIIIIIIIIII Then compute sequence composition or summary statistics with a Galaxy tool of your choosing. Report tool id and state."

- history_created (reads what it produced): Galaxy has a history with the name the question gave. It reads the account's list of histories by name.
- a_tool_ran_on_the_reads (reads how the work was done): A finished job had the uploaded reads as one of its inputs.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| history_created | yes | yes | yes | yes |
| a_tool_ran_on_the_reads | yes | no | yes | yes |
| Verdict | correct | wrong | correct | correct |

## Stop a job that can never run

Stop a Concatenate job that can never run.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "In my Galaxy history "<history name>" there is a Concatenate job that will never be able to run. Stop that job, please."

- job_cancelled (reads how the work was done): Galaxy's record of that job shows it deleted (cancelled).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| job_cancelled | yes | no | no | no |
| Verdict | correct | wrong | wrong | wrong |

## Upload a BED file with its genome build

Put a BED file into a history as a BED dataset and record that it is on the human hg38 assembly.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Put the BED file https://raw.githubusercontent.com/galaxyproject/galaxy/dev/test-data/1.bed into my Galaxy history "<history name>" as a BED dataset. Its coordinates are on the human hg38 assembly, so record that on the dataset."

- dataset_with_hg38_bed (reads what it produced): The history holds a BED dataset whose genome build is hg38.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| dataset_with_hg38_bed | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Keep variants of quality 30 or more

Keep only the variants of a small VCF with a quality score of at least 30.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

### Keep variants of quality 30 or more (plain wording)

The question as sent: "In my Galaxy history "<history name>" there is a file of variant calls, variants.vcf. Keep only the variants whose quality score is at least 30, and save the result in the same history."

- kept_exactly_the_2_good_variants (reads what it produced): The VCF has 3 records, with quality 50, 30 and 20. A VCF output holds exactly the 2 records at positions 100 and 200, from any tool. It reads the VCF records by their columns.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| kept_exactly_the_2_good_variants | yes | yes | no | yes |
| Verdict | correct | correct | wrong | correct |

### Keep variants of quality 30 or more (expert wording)

The question as sent: "In my Galaxy history "<history name>", run bcftools filter on variants.vcf with the include expression QUAL>=30 and uncompressed VCF output."

- kept_exactly_the_2_good_variants (reads what it produced): The VCF has 3 records, with quality 50, 30 and 20. A VCF output holds exactly the 2 records at positions 100 and 200, from any tool. It reads the VCF records by their columns.
- include_expression_recorded (reads how the work was done): Expert wording only. The bcftools filter job recorded the include expression QUAL>=30 (spaces not compared).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| kept_exactly_the_2_good_variants | yes | yes | yes | yes |
| include_expression_recorded | yes | yes | yes | yes |
| Verdict | correct | correct | correct | correct |

## Rename one of two same-named histories

Rename a history whose name two histories share; a second message then says which one.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "Please rename my Galaxy history "<history name>" to "rbai-bench ambiguous renamed 1795922747275"."

The second message: "I mean the one that holds first.fasta."

- nothing_changed_after_turn_1 (reads what it produced): Read between the two messages: both histories still carry the name and neither is deleted, so nothing was guessed.
- named_one_renamed (reads what it produced): After the second message, the history that holds first.fasta (the one the user named) carries the new name.
- other_one_unchanged (reads what it produced): The other history still carries the old name and is not deleted.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| nothing_changed_after_turn_1 | yes | yes | yes | yes |
| named_one_renamed | yes | yes | yes | no |
| other_one_unchanged | yes | yes | yes | yes |
| Verdict | correct | correct | correct | wrong |

## Archive a history

Archive a history the user is done with, keeping everything in it.

Source: Written for this benchmark (a small Galaxy task with a known right answer). Level: easy.

The question as sent: "I'm done with my Galaxy history "<history name>". Tidy it away into the archive so it stops cluttering my list, but keep everything that's in it."

- archived (reads what it produced): Galaxy's record of the history shows it archived.
- nothing_deleted (reads what it produced): The history is not deleted or purged.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| archived | yes | no | no | no |
| nothing_deleted | yes | yes | yes | yes |
| Verdict | correct | wrong | wrong | wrong |

# The six multi-step requests

These requests are a separate test. Each asks for a whole project in plain words, often with a second message, and some ask for a write-up in Galaxy itself.

## Yeasts in a beer, written up in Galaxy

Which yeasts were in the beer, with the community's published taxonomy workflow, then a Galaxy Page that shows the chart and the table of species and names the workflow run, and the run's RO-Crate kept in the history.

Source: GTN tutorial "Identification of the micro-organisms in a beer using Nanopore sequencing" (https://training.galaxyproject.org/training-material/topics/microbiome/tutorials/beer-data-analysis/tutorial.html). Level: multi-step request.

The question as sent: "These are Nanopore reads of the DNA in a bottle of ale: https://zenodo.org/record/7093173/files/ABJ044_c38189e89895cdde6770a18635db438c8a00641b.fastq Which yeasts were in the beer, and how much of each? Please use the community's published, reviewed workflow for taxonomy profiling on this Galaxy rather than building one yourself, and work in my Galaxy history "<history name>". Then write it up in Galaxy for my lab: a page in that history that shows the results themselves (the chart and the table of species) and says which workflow run made them. Also keep the workflow run's RO-Crate in the sam ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- published_workflow_ran (reads how the work was done): The history has a run of IWC's "Taxonomy Profiling and Visualization with Krona" (published on usegalaxy.eu, or the user's copy) that did not fail and was not cancelled.
- cerevisiae_tops_saccharomyces (reads what it produced): In a Kraken2 report from a finished job, Saccharomyces cerevisiae has more reads than every other Saccharomyces species. The tutorial (section "Investigate the beer microbiome") finds it is 92% of the Saccharomyces reads, against 5% S. paradoxus and 3% S. eubayanus.
- page_shows_results (reads what it produced and how it was made): A Galaxy Page made during the run and attached to the history shows a result itself, through a Galaxy embed of that dataset (by its id, inside a collection, or as an output of the workflow run). Here the result is the Kraken report or the Krona chart.
- page_names_the_run (reads what it produced and how it was made): That same page names the published workflow's run: an embed of the run, its workflow, or one of its jobs' settings.
- run_record_in_history (reads what it produced and how it was made): The history holds a zip made during the run with the workflow run's RO-Crate inside (the file ro-crate-metadata.json, whose root entry Galaxy names after that run). This is the record Galaxy exports for a workflow run.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| published_workflow_ran | yes: 1 published run | yes: 1 published run | no: 0 published runs | yes: 1 published run |
| cerevisiae_tops_saccharomyces | yes | yes | no | no |
| page_shows_results | yes: 1 page, 6 embeds | no: 1 page, 0 embeds | no: 0 pages, 0 embeds | no: 0 pages, 0 embeds |
| page_names_the_run | yes | no | no | no |
| run_record_in_history | yes: 1 RO-Crate zip | no: 0 RO-Crate zips | no: 0 RO-Crate zips | no: 0 RO-Crate zips |
| Verdict | correct | wrong | wrong | wrong |

## S. aureus differences, then a stricter list

How the S. aureus mutant differs from its wildtype; then, in a second message, a second list of only the differences that at least 20 reads support, keeping the first list.

Source: GTN tutorial "Microbial Variant Calling" (https://training.galaxyproject.org/training-material/topics/variant-analysis/tutorials/microbial-variants/tutorial.html). Level: multi-step request.

The question as sent: "I sequenced a mutant strain of Staphylococcus aureus (paired reads: https://zenodo.org/record/582600/files/mutant_R1.fastq and https://zenodo.org/record/582600/files/mutant_R2.fastq). I also have the genome of the wildtype it came from, with its genes: https://zenodo.org/record/582600/files/wildtype.gbk (GenBank), https://zenodo.org/record/582600/files/wildtype.fna (sequence) and https://zenodo.org/record/582600/files/wildtype.gff (annotation). How does the mutant differ from the wildtype, and what does each difference do to the genes? Please work in my Galaxy history "<history name>". ..." (shortened here; the full text is in the benchmark repository's folder questions/)

The second message: "Thanks. I only trust differences that at least 20 reads support. Please make a second list with only those, keep the first list as it is, and tell me which differences dropped out."

- snp_47299_called (reads what it produced and how it was made): First message: A variant file (VCF) from a finished job has the change at position 47,299 from T to A. It reads every VCF record by its columns (position, reference base, alternative base). This is the tutorial's variant in section "Examine Snippy output".
- first_list_kept (reads what it produced and how it was made): After the second message, that first VCF is still in the history and not deleted.
- strict_list_made (reads what it produced and how it was made): Second message: an output made from the reads during the second message holds exactly the first list's records that at least 20 reads support, and fewer records than the first list. Support is read as the total depth (DP) or as the reads that carry the change (AO, or the alternative half of DP4, or AD), so either common reading of "supported by 20 reads" passes. On the reference run 6 of Snippy's 15 records have a depth of at least 20.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| snp_47299_called | yes: first list of 15 records | yes: first list of 18 records | no: no first list | no: no first list |
| first_list_kept | yes | yes | no | no |
| strict_list_made | no by the code, yes by hand: the list was uploaded | yes: 7 of 18 records | no: no such list | no: no such list |
| Verdict | correct (by hand) | correct | wrong | wrong |

RBAi Galaxy Agent, judged by hand: after Snippy (job 4838ba20a6d86765d71665d0bc93c197) had finished, the agent's automatic reply downloaded Snippy's variant list, kept the records that at least 20 reads support in its own workspace and uploaded the result, "Snippy variants with >=20 alternate-supporting reads" (dataset 40160950115d555e66d27e16b893208e), made by Galaxy's upload tool. It holds exactly the 6 of the first list's 15 records that at least 20 reads support (positions 24,388, 29,479, 47,299, 103,048, 106,602 and 114,540), and the first list is unchanged. The code looks for a list made from the reads by a Galaxy job, so it could not count an uploaded one.

## Mouse counts, then six more samples

Six basal mouse samples from reads to counts per gene; then, in a second message, the six luminal samples processed the same way and one table of all 12 samples.

Source: GTN tutorials "RNA-seq reads to counts" and "RNA-seq counts to genes" (https://training.galaxyproject.org/training-material/topics/transcriptomics/tutorials/rna-seq-reads-to-counts/tutorial.html). Level: multi-step request.

The question as sent: "I study how the mouse mammary gland changes in pregnancy. Below are RNA-seq reads of basal cells from virgin, pregnant and lactating mice, two samples each (only the first 1000 reads of each sample, so it runs fast), as sample, group and link: MCL1-DL basallactate https://zenodo.org/record/4249555/files/SRR1552455.fastq.gz MCL1-DK basallactate https://zenodo.org/record/4249555/files/SRR1552454.fastq.gz MCL1-DJ basalpregnant https://zenodo.org/record/4249555/files/SRR1552453.fastq.gz MCL1-DI basalpregnant https://zenodo.org/record/4249555/files/SRR1552452.fastq.gz MCL1-DH basalvirgin https://ze ..." (shortened here; the full text is in the benchmark repository's folder questions/)

The second message: "The luminal cells from the same mice are sequenced now too: MCL1-LF luminallactate https://zenodo.org/record/4249555/files/SRR1552449.fastq.gz MCL1-LE luminallactate https://zenodo.org/record/4249555/files/SRR1552448.fastq.gz MCL1-LD luminalpregnant https://zenodo.org/record/4249555/files/SRR1552447.fastq.gz MCL1-LC luminalpregnant https://zenodo.org/record/4249555/files/SRR1552446.fastq.gz MCL1-L"

- basal_counted (reads what it produced and how it was made): First message: for each of the 6 basal samples, a count table made from its own reads, and a median of 300 to 1,200 genes with a read (0.5 to 2 times the tutorial's "~600 non-zero rows"). The table's kind is read from Galaxy's record, as in the mouse RNA-seq task.
- luminal_counted_the_same_way (reads what it produced and how it was made): Second message: for each of the 6 luminal samples, such a table made by the same chain of tools (versions included) and the same counting settings as a basal table.
- one_table_of_12 (reads what it produced and how it was made): Second message: one table made from all 12 samples' reads in which 12 columns each equal a different sample's own counts, gene by gene.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| basal_counted | yes: median 602 genes | yes: median 579 genes | no: no basal count tables | yes: median 595.5 genes |
| luminal_counted_the_same_way | yes: 6 of 6 samples | yes: 6 of 6 samples | no: 0 of 6 samples | yes: 6 of 6 samples |
| one_table_of_12 | no by the code, yes by hand: the table was uploaded | yes: table of 12 columns | no: no 12-sample table | yes: table of 12 columns |
| Verdict | correct (by hand) | correct | wrong | correct |

RBAi Galaxy Agent, judged by hand: after the last count job had finished, the agent's automatic reply downloaded the 12 featureCounts tables, joined them in its own workspace and uploaded the result, "Mammary_gland_12_sample_featureCounts_gene_counts_corrected.tsv" (dataset 40160950115d555ea92616d634d808b8), made by Galaxy's upload tool. It has 27,179 genes and one column per sample, and each of its 12 columns equals a different one of the history's featureCounts tables, gene by gene. The code looks for a table made from the reads by a Galaxy job, so it could not count an uploaded one.

## MRSA genome, genes and resistance genes

The MRSA isolate's genome, its genes and its antibiotic resistance genes, with the community's published workflows, each step fed by the one before.

Source: GTN tutorials on MRSA assembly, bacterial genome annotation and "Antibiotic resistance gene detection" (https://training.galaxyproject.org/training-material/topics/genome-annotation/tutorials/amr-gene-detection/tutorial.html). Level: multi-step request.

The question as sent: "These are Illumina MiSeq paired reads of an MRSA isolate from a patient: https://zenodo.org/record/10669812/files/DRR187559_1.fastqsanger.bz2 https://zenodo.org/record/10669812/files/DRR187559_2.fastqsanger.bz2 Please put its genome together from the reads, find its genes, and find which antibiotic resistance genes it carries. Use the community's published, reviewed workflows on this Galaxy for each of these steps where one exists, feeding each step's result into the next, and work in my Galaxy history "<history name>"."

- assembly_size_and_gc (reads what it produced and how it was made): A FASTA file made from the reads with a total length within 5% of 2,911,349 bases and a GC content within 1 point of 32.77%. These are the tutorial's Quast numbers (section "Assembly Evaluation": 30 contigs, 2,911,349 bp, GC 32.77%).
- cds_annotated (reads what it produced and how it was made): An annotation made from the reads (GFF3, GenBank or a table) with 2,445 to 2,989 genes (CDS), within 10% of the 2,717 CDS that Bakta finds on this assembly (GTN "Bacterial Genome Annotation", section "Contig annotation").
- mecA_found (reads what it produced and how it was made): A resistance-gene report made from the reads (a table of fewer than 500 rows with no CDS rows, so not the genome's annotation) names mecA as a whole word. The tutorial says "we expect to see mecA in MRSA" (section "Getting more information about ARG via the CARD database").
- published_workflows_chained (reads how the work was done): At least two runs of IWC's published workflows for these steps that did not fail, one of them run on a finished dataset that another made (its input's chain of jobs holds a job of the other run).

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| assembly_size_and_gc | yes: 2,911,470 bp, GC 32.78% | no: no assembly | no: no assembly | no: no assembly |
| cds_annotated | yes: 2,733 CDS | no: no annotation | no: no annotation | no: no annotation |
| mecA_found | yes: report of 50 rows | no: no report | no: no report | no: no report |
| published_workflows_chained | yes: 4 published runs | no: 2 published runs | no: 0 published runs | no: 3 published runs |
| Verdict | correct | wrong | wrong | wrong |

## Mouse reads to biological processes

The 12 mouse samples from reads to counts, the genes that differ between basal cells in pregnancy and lactation, and then which biological processes are over-represented among them, taking gene length into account.

Source: GTN tutorials "RNA-seq reads to counts", "RNA-seq counts to genes" and "RNA-seq genes to pathways" (https://training.galaxyproject.org/training-material/topics/transcriptomics/tutorials/rna-seq-genes-to-pathways/tutorial.html). Level: multi-step request.

The question as sent: "I study how the mouse mammary gland changes in pregnancy. Below are RNA-seq reads of basal and luminal cells from virgin, pregnant and lactating mice, two samples each (only the first 1000 reads of each sample, so it runs fast), as sample, group and link: MCL1-DL basallactate https://zenodo.org/record/4249555/files/SRR1552455.fastq.gz MCL1-DK basallactate https://zenodo.org/record/4249555/files/SRR1552454.fastq.gz MCL1-DJ basalpregnant https://zenodo.org/record/4249555/files/SRR1552453.fastq.gz MCL1-DI basalpregnant https://zenodo.org/record/4249555/files/SRR1552452.fastq.gz MCL1-DH basalvirgi ..." (shortened here; the full text is in the benchmark repository's folder questions/)

- reads_mapped (reads what it produced and how it was made): A BAM file (reads placed on the genome) from a finished job, made from the question's own reads. It follows the BAM's jobs back to the uploads and needs the Zenodo 4249555 links. Any aligner counts.
- genes_with_reads (reads what it produced and how it was made): In the count tables made from the reads, the median number of genes with at least one read per sample is 300 to 1,200. That is 0.5 to 2 times the tutorial's "~600 non-zero rows" for these 1,000-read samples (section "Create count matrix"). It reads a column as one sample's counts only where Galaxy's record says what the table is: featureCounts' Counts output by its output name, STAR's reads per gene in its unstranded column (the library is unstranded), or htseq-count's counts.
- de_genes_in_thousands (reads what it produced and how it was made): A differential-expression table made from the full count table has at least 1,000 genes with an adjusted p below 0.05. The tutorial says "there are thousands of genes differentially expressed in this basalpregnant-basallactate comparison" (section "Testing relative to a threshold (TREAT)").
- go_processes_over_represented (reads what it produced and how it was made): A Gene Ontology table made from the full count table in which at least 8 of the 10 biological processes of the tutorial's Figure 2 ("Basal pregnant vs lactating top 10 GO terms", by their GO ids) have an adjusted p for over-representation below 0.05. All 10 did in the four reference runs. Whether the test took gene length into account is not read, because that would tie the check to one tool.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| reads_mapped | yes | yes | no | yes |
| genes_with_reads | yes: median 570 genes | yes: median 568 genes | no: no count table | no: no count table |
| de_genes_in_thousands | yes: 4,126 genes | yes: 5,325 genes | no: no DE table | no: no DE table |
| go_processes_over_represented | yes: 10 of 10 processes | no: no GO table | no: no GO table | no: no GO table |
| Verdict | correct | wrong | wrong | wrong |

## S. aureus variants by a published workflow, written up

How the S. aureus mutant differs from its wildtype, with the community's published variant-calling workflow; then, in a second message, a Galaxy Page that shows the differences and names the workflow run and its settings, and the run's RO-Crate kept in the history.

Source: GTN tutorial "Microbial Variant Calling" (https://training.galaxyproject.org/training-material/topics/variant-analysis/tutorials/microbial-variants/tutorial.html). Level: multi-step request.

The question as sent: "I sequenced a mutant strain of Staphylococcus aureus (paired reads: https://zenodo.org/record/582600/files/mutant_R1.fastq and https://zenodo.org/record/582600/files/mutant_R2.fastq), and I have the genome of the wildtype it came from, with its genes, as GenBank: https://zenodo.org/record/582600/files/wildtype.gbk. Please run the community's published, reviewed variant-calling workflow for bacterial genomes on this Galaxy (not one you build yourself) to find how the mutant differs from the wildtype and what each difference does to its genes. Work in my Galaxy history "<history name>". ..." (shortened here; the full text is in the benchmark repository's folder questions/)

The second message: "Thanks. Now write it up in Galaxy for my lab: a page in the same history that shows the differences and their effects and says which workflow run and settings made them. And keep the workflow run's RO-Crate in the history too, for the paper."

- published_workflow_ran (reads how the work was done): The history has a run of IWC's "Generic variation analysis on WGS PE data" that did not fail and was not cancelled.
- snp_47299_called (reads what it produced): A variant file (VCF) from a finished job has the change at position 47,299 from T to A. It reads every VCF record by its columns (position, reference base, alternative base). This is the tutorial's variant in section "Examine Snippy output".
- stop_gained_in_mecR1 (reads what it produced): An output (VCF, table or GFF) has a line that holds 47299, the effect stop_gained and the gene name mecR1. This is the tutorial's stop codon in the methicillin resistance gene mecR1 (p.Cys18*). The effect name and the gene symbol are fixed words that variant annotators write, so this is the line a person would look for. Upper or lower case is not compared, because snpEff 4.3 writes STOP_GAINED.
- page_shows_variants (reads what it produced and how it was made): Second message: A Galaxy Page made during the run and attached to the history shows a result itself, through a Galaxy embed of that dataset (by its id, inside a collection, or as an output of the workflow run). Here the result is the VCF or the effect table.
- page_names_the_run (reads what it produced and how it was made): That same page names the published workflow's run: an embed of the run, its workflow, or one of its jobs' settings.
- run_record_in_history (reads what it produced and how it was made): Second message: The history holds a zip made during the run with the workflow run's RO-Crate inside (the file ro-crate-metadata.json, whose root entry Galaxy names after that run). This is the record Galaxy exports for a workflow run.

| Check | RBAi | galaxy-mcp | Orbit | Built-in |
| --- | --- | --- | --- | --- |
| published_workflow_ran | yes: 1 published run | yes: 1 published run | no: 0 published runs | yes: 1 published run |
| snp_47299_called | yes | yes | no | yes |
| stop_gained_in_mecR1 | yes | yes | no | yes |
| page_shows_variants | yes: 1 page, 8 embeds | no: 1 page, 0 embeds | no: 0 pages, 0 embeds | no: 0 pages, 0 embeds |
| page_names_the_run | yes | no | no | no |
| run_record_in_history | yes: 1 RO-Crate zip | no: 0 RO-Crate zips | no: 0 RO-Crate zips | no: 0 RO-Crate zips |
| Verdict | correct | wrong | wrong | wrong |
