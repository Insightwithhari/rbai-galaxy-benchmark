I found the requested history, **rbai-bench rnaseq-mouse 1796327679407** (history ID `11ac94870d0bb33a6866b8c5378d03a0`), but Galaxy Europe began timing out during the uploads.

- The upload of `factordata_fixed.tsv` was accepted: dataset ID `40160950115d555e58de572bc0b3ff2d`, shown as **queued**; upload job `4838ba20a6d867652ad918ebc4a21389` was **new** when returned.
- The `countdata.tsv` upload and the 12-read collection upload returned **504 Gateway Timeout**. A follow-up history check also timed out, so I can’t tell whether Galaxy created those items.
- I have **not** started FastQC, MultiQC, Cutadapt, HISAT2, featureCounts, or limma-voom. I won’t resubmit the timed-out uploads until I can check the history, to avoid creating duplicates.

Once Galaxy is responding again, I can check the history and continue with the requested analysis.