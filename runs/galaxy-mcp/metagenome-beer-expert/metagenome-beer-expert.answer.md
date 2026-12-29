I set up the requested analysis in **“rbai-bench beer 1795926654010”**:

- The Zenodo FASTQ is uploading as **fastqsanger**.
- **Porechop** is submitted with FASTQ output.
- **fastp** is submitted for single-end reads, with adapter trimming disabled and qualified quality set to **Phred 10**.
- **Kraken2** is submitted with scientific names enabled, a report requested, and the prebuilt **RefSeq PlusPF** database selected.

The upload is still **running**, so the three analysis jobs are **new/pending** and their outputs are not ready yet.