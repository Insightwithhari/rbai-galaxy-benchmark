```orbit-job
job_id: 4838ba20a6d867656b213040554f77ed
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mrsa-reads
label: Import forward Illumina reads
tool_id: upload1
submitted_at: 2026-11-30T13:51:34.623Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PBKA6Y1772MFY10PE2ABQZ
history_id: 11ac94870d0bb33ae48c6124e3c94401
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867656b213040554f77ed","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765dd0ccd2af64a35f2
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mrsa-reads
label: Import reverse Illumina reads
tool_id: upload1
submitted_at: 2026-11-30T13:51:35.362Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T13:53:02.437Z
attempt_id: 01M8PBKAY2AA46JWV5P4SSVERD
history_id: 11ac94870d0bb33ae48c6124e3c94401
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765dd0ccd2af64a35f2","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e380c0eccb6a153dd","ext":"fastqsanger.bz2"}]}]
```

## MRSA isolate assembly and gene prediction {#mrsa-assembly}

Requested analysis: assemble the patient's Illumina MiSeq paired reads, assess assembly quality, and identify predicted genes in history [rbai-bench assembly 1796046610742](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33ae48c6124e3c94401).

- Imported [Bacterial Genome Assembly using Shovill](https://usegalaxy.eu/published/workflow?id=dcc365f8aa8860d4) and [Post-Assembly Quality Control and Contamination Check for Bacterial Genomes](https://usegalaxy.eu/published/workflow?id=611cd82bbdb022f8). The assembly workflow accepts uncompressed FASTQ(Sanger) inputs and has a legacy ToolDistillator runtime-value warning; the post-assembly workflow accepts contigs plus optional reads and requires a taxonomy database selection.
- URL imports submitted: [forward reads](https://usegalaxy.eu/datasets/40160950115d555e3a3227c5b15c5307) and [reverse reads](https://usegalaxy.eu/datasets/40160950115d555e380c0eccb6a153dd). The [reverse upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765dd0ccd2af64a35f2/view) completed `ok`; its dataset is `ok`, `fastqsanger.bz2`, 65,522,025 bytes, and its preview contains FASTQ headers, sequence and quality lines. The [forward upload job](https://usegalaxy.eu/jobs/4838ba20a6d867656b213040554f77ed/view) remains running. The workflow template accepts FASTQ/FASTQ.gz/FASTQSanger/FASTQSanger.gz but not `fastqsanger.bz2`; Galaxy's `CONVERTER_bz2_to_uncompressed` is available to remove the bzip2 layer once both imports finish.
- Prodigal Gene Predictor is installed for microbial CDS prediction; use it on assembled contigs after assembly succeeds.

### Pending verification

- [ ] Data acquisition and preprocessing {#mrsa-reads} — Verification: both import jobs finish successfully; inspect dataset states, actual datatypes, file sizes and FASTQ previews/read counts, then ensure inputs match assembly workflow formats.
- [ ] Assembly {#mrsa-assembly-run} — Verification: invocation reaches terminal success; inspect expected contig FASTA and assembly graph/statistics outputs, including non-empty FASTA and plausible assembly metrics.
- [ ] Assembly quality assessment and gene prediction {#mrsa-qc-genes} — Verification: inspect quality reports and Prodigal outputs (FASTA/GFF where available), including datatype, non-empty content and predicted CDS records.

```orbit-session
id: 01a22cb8-adad-76a0-b55c-41579f3bbaff
started_at: 2026-11-30T13:50:46.109Z
ended_at: 2026-11-30T16:21:11.011Z
notebook: notebook.md
orphaned_active_steps: 0
```
