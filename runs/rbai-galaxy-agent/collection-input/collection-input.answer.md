Created the requested history, uploaded both FASTQ datasets as `fastqsanger`, and built a LIST collection.

- **History:** `rbai-bench collection-input 1795921018717` — ID `11ac94870d0bb33a3f5dbdc848dfe7a9`
- **Collection:** `FASTQ samples` — ID `53b7589c5fc4af13`
- **FastQC:** Submitted against the collection as a batch, producing one FastQC run per collection element. Both jobs were reported as **new** when submitted:
  - `4838ba20a6d8676586f34a7994975910`
  - `4838ba20a6d86765f6e216879129d550`

Galaxy accepted the collection input; the uploaded datasets were still queued at submission, so the FastQC jobs will proceed when they are ready.

**Note:** I accidentally created two additional empty histories with the same name. Their IDs are `11ac94870d0bb33a2bfbfc43c5e2fdb5` and `11ac94870d0bb33ae7459ef91203d1b6`; I left them untouched.