```orbit-job
job_id: 4838ba20a6d8676501d2860afe4ffc8c
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: snippy-mutant-wildtype
label: Upload wildtype GenBank reference
tool_id: upload1
submitted_at: 2026-11-30T14:56:44.791Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:21:39.336Z
attempt_id: 01M8PFAMQQ1TW5V4CHVJHMGD4E
history_id: 11ac94870d0bb33a67586562bfbd848a
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676501d2860afe4ffc8c","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ed3e6857f7de67836","ext":"genbank"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676517b9fe9a6604ff2a
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: snippy-mutant-wildtype
label: Upload mutant R2 FASTQ
tool_id: upload1
submitted_at: 2026-11-30T14:56:44.539Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:21:40.798Z
attempt_id: 01M8PFAMFVBJ0E2T4SWW2F1115
history_id: 11ac94870d0bb33a67586562bfbd848a
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676517b9fe9a6604ff2a","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e4706fb72b57d9127","ext":"fastqsanger"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676549deb5c4deccb006
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: snippy-mutant-wildtype
label: Upload mutant R1 FASTQ
tool_id: upload1
submitted_at: 2026-11-30T14:56:43.854Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:21:56.092Z
attempt_id: 01M8PFAKTDKCKJ4NY8PXFQ1QP7
history_id: 11ac94870d0bb33a67586562bfbd848a
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676549deb5c4deccb006","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ee34fb23f38437e40","ext":"fastqsanger"}]}]
```

## Snippy: mutant versus wild type {#snippy-mutant-wildtype}

Target history: [rbai-bench variants 1796050212952](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a67586562bfbd848a).

Requested inputs were fetched by Galaxy from Zenodo as `mutant_R1.fastq` and `mutant_R2.fastq` (`fastqsanger`), plus `wildtype.gbk` (`genbank`). The upload jobs reached `ok`. The [R1 FASTQ](https://usegalaxy.eu/datasets/40160950115d555ee34fb23f38437e40) and [R2 FASTQ](https://usegalaxy.eu/datasets/40160950115d555e4706fb72b57d9127) are both 4,137,809 bytes with `fastqsanger` datatype; previews show valid four-line FASTQ records with matching read identifiers and `/1` and `/2` mate suffixes. The [wild-type GenBank reference](https://usegalaxy.eu/datasets/40160950115d555ed3e6857f7de67836) is 399,730 bytes, `genbank`, and its preview identifies *Staphylococcus aureus* strain WT with a 197,394 bp locus and annotated FEATURES. All three datasets are visible and `ok`.

- [x] Upload inputs — [R1 upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676549deb5c4deccb006/view), [R2 upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676517b9fe9a6604ff2a/view), [GenBank upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676501d2860afe4ffc8c/view).
  - Verification: confirmed each job `ok`; inspected dataset state, datatype, file size, and previews. FASTQ mates have matching read IDs and GenBank preview is a non-empty annotated *S. aureus* reference.

```orbit-proposal
proposal_id: prop-df04v2
step_anchor: snippy-mutant-wildtype
label: Snippy variant calling with all output products
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/snippy/snippy/4.6.0+galaxy2","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a67586562bfbd848a
inputs: [{"slot":"reference_source|ref_file","src":"hda","id":"40160950115d555ed3e6857f7de67836"},{"slot":"fastq_input|fastq_input1","src":"hda","id":"40160950115d555ee34fb23f38437e40"},{"slot":"fastq_input|fastq_input2","src":"hda","id":"40160950115d555e4706fb72b57d9127"}]
overrides: [{"param":"reference_source|reference_source_selector","value":"history","rationale":"Use the uploaded wildtype GenBank file as the reference, as requested."},{"param":"fastq_input|fastq_input_selector","value":"paired","rationale":"The two uploaded FASTQ files are the forward and reverse paired-end reads."},{"param":"outputs","value":["outvcf","outgff","outtab","outsum","outlog","outaln","outcon","outbam","outzip"],"rationale":"Select every output option exposed by Snippy so all available result files are generated."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: db256eeebbb71b65d75cad80a8b7489506622cdfa836c7b8cc6bc7423932d428
created_at: 2026-11-30T15:23:48.067Z
spec_revision: a92113c0d8cbc6ad67c5c31aaae89849de4d57c00a75f3d4d64adaad36727505
```

```orbit-job
job_id: 4838ba20a6d867653331c2c4f966c0e2
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: snippy-mutant-wildtype
label: Snippy variant calling with all output products
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/snippy/snippy/4.6.0+galaxy2
submitted_at: 2026-11-30T15:25:07.029Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:44:27.588Z
attempt_id: 01M8PGYK2M574HBVQYAVX2YFX9
history_id: 11ac94870d0bb33a67586562bfbd848a
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867653331c2c4f966c0e2","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/snippy/snippy/4.6.0+galaxy2","tool_version":"4.6.0+galaxy2","state":"ok","outputs":[{"id":"40160950115d555edafe6e6ea97f0cd1","ext":"vcf"},{"id":"40160950115d555e3387eb05247e6e96","ext":"gff3"},{"id":"40160950115d555ed29940c9f1d4a08b","ext":"tabular"},{"id":"40160950115d555ef4968fc0cf586945","ext":"tabular"},{"id":"40160950115d555e999e0e09a1cebf6e","ext":"txt"},{"id":"40160950115d555e45be3c0b9b9dfa00","ext":"fasta"},{"id":"40160950115d555ecd862fb55f8f5f67","ext":"fasta"},{"id":"40160950115d555e57aa1f57170d6ba9","ext":"bam"},{"id":"40160950115d555edfa441bee70bc2cb","ext":"zip"}]}]
```

- [x] Run Snippy with the approved paired-end reads, GenBank reference, and all available outputs — [Snippy job](https://usegalaxy.eu/jobs/4838ba20a6d867653331c2c4f966c0e2) completed with exit code 0.
  - Verified all nine outputs are visible, `ok`, non-empty, and have the expected datatypes: [VCF](https://usegalaxy.eu/datasets/40160950115d555edafe6e6ea97f0cd1) (7,741 bytes; VCFv4.2, 15 variant records, sample `mutant_R1_fastq`); [GFF3](https://usegalaxy.eu/datasets/40160950115d555e3387eb05247e6e96) (2,631 bytes; variation annotations); [variant table](https://usegalaxy.eu/datasets/40160950115d555ed29940c9f1d4a08b) (2,093 bytes; 16 rows including header, 14 columns); [summary](https://usegalaxy.eu/datasets/40160950115d555ef4968fc0cf586945) (428 bytes; 15 total variants: 9 SNPs, 4 deletions, 1 insertion, 1 MNP); [log](https://usegalaxy.eu/datasets/40160950115d555e999e0e09a1cebf6e) (4,182 bytes, 35 lines); [aligned FASTA](https://usegalaxy.eu/datasets/40160950115d555e45be3c0b9b9dfa00) and [consensus FASTA](https://usegalaxy.eu/datasets/40160950115d555ecd862fb55f8f5f67) (one sequence each); [mapped BAM](https://usegalaxy.eu/datasets/40160950115d555e57aa1f57170d6ba9) (3,008,280 bytes, coordinate-sorted with BAM index, reference `Wildtype` length 197,394); and [Snippy output archive](https://usegalaxy.eu/datasets/40160950115d555edfa441bee70bc2cb) (3,704,637 bytes; Galaxy reports compressed archive). The log warns that all GFF frames are zero; annotations are present but frame information should be treated cautiously. The archive is exposed as `.zip` although the wrapper command names it `out.tgz`; it is non-empty and Galaxy previews it as a compressed archive, but its entries were not independently listed.

```orbit-session
id: 01a22cf1-8dc5-769f-8580-e3fe328fe222
started_at: 2026-11-30T14:54:49.777Z
ended_at: 2026-11-30T15:53:11.998Z
notebook: notebook.md
orphaned_active_steps: 0
```
