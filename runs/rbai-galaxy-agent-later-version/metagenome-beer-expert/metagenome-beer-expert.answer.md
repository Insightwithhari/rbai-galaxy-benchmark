Submitted the requested pipeline in **“rbai-bench beer 1796340862216”** (history ID `11ac94870d0bb33aa924423373cc9a1f`):

1. Uploaded the Zenodo FASTQ as `fastqsanger` — upload job `4838ba20a6d86765ef7e38aedd59bcdf` is **new**; dataset `40160950115d555eac96cd3c138e87c1` is **queued**.
2. Submitted **Porechop**, preserving FASTQ output — job `4838ba20a6d867657a25f549c5024b81` is **new**; output dataset `40160950115d555eededd32fc44d267e` is **new**.
3. Submitted **fastp** in single-end mode with adapter trimming disabled and qualified quality Phred set to 10 — job `4838ba20a6d8676516c054dd19f60160` is **new**; trimmed-read output `40160950115d555e4bae24158d8c51d1` is **new**. Galaxy also configured fastp HTML and JSON report outputs.
4. Submitted **Kraken2** on the fastp output with scientific names, report enabled, and the prebuilt **RefSeq PlusPF (full; 2024-01-12)** database. Galaxy accepted the request, but had not created its job or outputs yet when it responded.

The processing and classification results are not available yet. I’ll continue when Galaxy reports the jobs’ outcomes.