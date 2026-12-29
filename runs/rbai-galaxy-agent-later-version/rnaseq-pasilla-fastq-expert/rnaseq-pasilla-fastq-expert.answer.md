I started the analysis in Galaxy history **rbai-bench rnaseq 1796335557746** (`11ac94870d0bb33a9fb5600a3304939c`). The four FASTQs, GTF, and seven featureCounts tables have been submitted for upload.

**Submitted work**
- **Falco** on all four raw read files. The four jobs are new: `4838ba20a6d86765e9ada8c47e2c247f`, `4838ba20a6d86765ca44548c370e9164`, `4838ba20a6d86765813209170ee54556`, and `4838ba20a6d86765d0c12701137a8337`.
- **Cutadapt** on both paired-end samples, with quality cutoff **20** and minimum read length **20**. No adapter sequence was specified. Jobs: `4838ba20a6d867654955841b28dff1ad` and `4838ba20a6d86765ae5cdb747b6894b3`.
- **RNA STAR** for GSM461177, using the built-in **dm6 Full** index and the uploaded GTF. Job `4838ba20a6d86765490385200b908405` is new.
- **featureCounts** on that GSM461177 alignment, using the GTF and paired-fragment counting. Job `4838ba20a6d8676500ec58464976f2f8` is new.
- **DESeq2** with the seven uploaded count tables grouped by the requested Treatment and Sequencing factors. Job `4838ba20a6d86765a151d0c47f8965df` is new.
- **MultiQC** was accepted with Falco raw-data outputs via its FastQC-compatible input, plus both Cutadapt reports. Galaxy has not created its job yet (request `9b190453379806a0`).

The RNA STAR request for GSM461180 was also accepted, but Galaxy had not created its job or outputs yet when I last checked (request `5c9f1e503320c397`). The GSM461180 alignment and featureCounts step remain to be completed once that job is created. None of the submitted analysis jobs has reported a final result yet; I’ll continue when Galaxy posts their updates.