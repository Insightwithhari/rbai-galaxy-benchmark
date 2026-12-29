Verified the newly completed uploads: [countdata.tsv](https://usegalaxy.eu/datasets/40160950115d555ee4006d2058d9d786) is a non-empty tabular matrix with 12 sample columns, and [MCL1-LC](https://usegalaxy.eu/datasets/40160950115d555ee60c88454a57b9f1) is a valid FASTQ with 1,000 reads. Count and factor table sample IDs match across all 12 samples. The [FASTQ collection](https://usegalaxy.eu/collection/c92f5fe0b990dbde/sheet) currently has 6 of 12 elements ready; the other six uploads are still running, so I have not started QC.

The independent limma-voom step is ready for review:

| Setting | Proposed value | Rationale |
|---|---|---|
| Count matrix | [countdata.tsv](https://usegalaxy.eu/datasets/40160950115d555ee4006d2058d9d786) | User-provided counts |
| Factor table | [factordata_fixed.tsv](https://usegalaxy.eu/datasets/40160950115d555e204b025460172899) | Maps samples to groups |
| Method | voom | Requested method |
| Input format | matrix | One count matrix plus factor table |
| Contrast | `basalpregnant-basallactate` | Requested contrast |
| Annotation | off | No annotation file provided |
| Low-expression filter | CPM ≥ 0.5 in at least 2 samples | Requested threshold |

To submit this run, type **`/approve prop-b1rk5e`**.