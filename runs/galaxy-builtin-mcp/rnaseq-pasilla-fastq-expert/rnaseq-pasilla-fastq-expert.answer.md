I added all 12 requested files to **rbai-bench rnaseq 1796060993233**. The GTF and some count tables have finished uploading; the remaining FASTQ and count-file fetches are still queued or running.

I submitted:
- Falco QC for the four raw read files, and MultiQC using those Falco reports.
- Paired Cutadapt runs for GSM461177 and GSM461180 with quality cutoff 20 and minimum length 20.
- Paired RNA STAR runs using the uploaded GTF and the built-in Drosophila index, which Galaxy identifies as `apiMel3`.
- DESeq2 with the requested Treatment and Sequencing factor assignments across the seven count tables.

Those analyses have not completed yet; their inputs are still uploading or queued, so there are no finished reports or DESeq2 results to confirm. I also could not submit featureCounts: the Galaxy wrapper attempted to use a cached annotation unavailable for the selected reference, and I couldn’t get it to accept the history GTF through its annotation selector.