I set this up in **“rbai-bench rnaseq 1795924793097”** and submitted the requested analyses. Processing is **still underway**, so the final QC, mapping, counting, and DESeq2 results are not ready yet. Galaxy currently shows no failed jobs.

**Uploads completed:** the GTF, GSM461180 read 1, and four count tables: GSM461180, GSM461181, GSM461176, and GSM461182.

**Uploads still processing:** GSM461177 read 1 and read 2, GSM461180 read 2, and the GSM461179, GSM461177, and GSM461178 count tables.

The downstream jobs have been submitted and are waiting on their inputs. I also submitted corrected Cutadapt jobs with **quality cutoff 20** and **minimum length 20**; earlier preliminary Cutadapt jobs are also visible in the history, but those did not carry the requested settings. The corrected trimmed reads are the later Cutadapt outputs (HIDs 41–46), with corresponding STAR jobs (HIDs 47–52) and featureCounts jobs (HIDs 53–56).

DESeq2 was submitted with the requested **Treatment** and **Sequencing** factor assignments. Its results are still pending.