Work is underway in **“rbai-bench rnaseq 1795886701481”** (history `11ac94870d0bb33ab64122b12e7997ea`). The requested files have been submitted for upload; Galaxy reports the annotation as ready, with some read and count uploads still processing.

- **Falco:** QC jobs are running for the four raw read files. MultiQC has also been submitted on their Falco raw-data reports. The MultiQC job (`4838ba20a6d8676508ee084a070cf0d9`) is **new** and not yet finished.
- **Cutadapt:** Two paired-end jobs (`4838ba20a6d867659f0d86422a8cc9aa`, `4838ba20a6d86765c16020473be96daa`) are **new**, using quality cutoff 20 and minimum length 20.
- **RNA STAR:** Two mapping jobs (`4838ba20a6d8676590ffec1a99f7ed96`, `4838ba20a6d867657aff9ce8d67454b9`) are **new**, using the built-in **dm6 Full (`dm6full`)** index and the supplied GTF.
- **featureCounts:** Two jobs (`4838ba20a6d86765adb710016c8efc73`, `4838ba20a6d86765095d4e05d87d0766`) are **new**, using that GTF with exon features grouped by `gene_id`; paired reads are counted as fragments, unstranded.
- **DESeq2:** Job `4838ba20a6d8676534b558f21ba1c7b6` is **new**. It uses the seven uploaded count tables in collection `37fda61ffa8d54fa` and the sample sheet `DESeq2_sample_sheet.tsv`; the model is `~ Sequencing + Treatment`, with untreated as the reference and treated as the target.
- **Falco correction:** One mistakenly submitted QC job on a count table (`4838ba20a6d867652ea21d5aab2313d9`) was cancelled, and QC was submitted for the omitted read instead. It is not part of the analysis.

None of the analysis jobs above has reported a completed result yet. Galaxy will notify me as jobs finish; I’ll then check the outcomes and report any errors or results.