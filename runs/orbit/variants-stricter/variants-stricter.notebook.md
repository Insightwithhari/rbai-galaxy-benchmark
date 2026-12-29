```orbit-job
job_id: 4838ba20a6d86765d7d3a85278531717
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Upload mutant R2 reads
tool_id: upload1
submitted_at: 2026-11-30T14:53:44.471Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:04:47.977Z
attempt_id: 01M8PF54MPG7XYYZX7QKSX73QM
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765d7d3a85278531717","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eede0335ceb619c9c","ext":"fastq"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765fb373b80d9dba5b7
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Upload wildtype GenBank file
tool_id: upload1
submitted_at: 2026-11-30T14:53:45.192Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:03:53.978Z
attempt_id: 01M8PF55B8V6PKTGF44FD01Q31
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765fb373b80d9dba5b7","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e0bfc48b4deb1986a","ext":"genbank"}]}]
```

```orbit-job
job_id: 4838ba20a6d867650b736d77c9eb7e0e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Upload wildtype GFF annotation
tool_id: upload1
submitted_at: 2026-11-30T14:53:44.930Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:04:21.209Z
attempt_id: 01M8PF55313S3Y62BBGSRVGHPC
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867650b736d77c9eb7e0e","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ef82e35496cc0a4d4","ext":"gff"}]}]
```

```orbit-job
job_id: 4838ba20a6d867658da0f909e32d67c9
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Upload mutant R1 reads
tool_id: upload1
submitted_at: 2026-11-30T14:53:43.635Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PF53TJJFN19G1YPEJRGHEC
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867658da0f909e32d67c9","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765820e52c573498588
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Upload wildtype reference FASTA
tool_id: upload1
submitted_at: 2026-11-30T14:53:44.699Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PF54VVR6B9GHZV00VB030G
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765820e52c573498588","tool_id":"upload1","tool_version":"1.1.7"}]
```

## Mutant vs wildtype variant analysis

Target history: [rbai-bench variants-stricter 1796049991511](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33aa21b3bf8aa854b2f).

- [ ] **Call and annotate mutant variants** {#mutant-variant-analysis}
  - Goal: identify SNVs and small indels from paired mutant reads relative to the supplied wildtype reference, then interpret predicted gene effects.
  - Candidate workflow: [IWC haploid paired-end variant calling](https://usegalaxy.eu/published/workflow?id=b79b71f468cd0075), imported to the target history. It provides QC, variant calling, SnpEff annotations, and an annotated variant table. Its required GTF differs from the supplied GFF; check GFF-to-GTF conversion and reference/annotation consistency before invoking it.
  - Input acquisition: server-side URL uploads in [the target history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33aa21b3bf8aa854b2f): [mutant_R1.fastq](https://usegalaxy.eu/datasets/40160950115d555e611d44e421bf6a7a) ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d867658da0f909e32d67c9/view)), [mutant_R2.fastq](https://usegalaxy.eu/datasets/40160950115d555eede0335ceb619c9c) ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765d7d3a85278531717/view)), [wildtype.fna](https://usegalaxy.eu/datasets/40160950115d555e0e3fa1fe42773336) ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765820e52c573498588/view)), [wildtype.gff](https://usegalaxy.eu/datasets/40160950115d555ef82e35496cc0a4d4) ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d867650b736d77c9eb7e0e/view)), and [wildtype.gbk](https://usegalaxy.eu/datasets/40160950115d555e0bfc48b4deb1986a) ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765fb373b80d9dba5b7/view)). Verification update: the GenBank upload reached `ok`; the dataset is GenBank, 399,730 bytes, and its preview identifies *Staphylococcus aureus* strain WT with a 197,394-bp sequence. This verifies that file's integrity/type and organism label, not its sequence concordance with the separate FASTA/GFF. The [mutant_R2.fastq upload](https://usegalaxy.eu/jobs/4838ba20a6d86765d7d3a85278531717/view) also reached `ok`; its [dataset](https://usegalaxy.eu/datasets/40160950115d555eede0335ceb619c9c) is non-empty (4,137,809 bytes), reported as FASTQ, and its preview has valid four-line FASTQ records with reverse-read identifiers ending `/2`. Full read count/whole-file validation remains part of follow-up; the FASTQ extension is generic rather than the workflow's explicitly listed `fastqsanger` format. At the most recent history check the R1 read and FASTA uploads were still running; downstream work remains pending.
  - GFF verification: the original [wildtype.gff](https://usegalaxy.eu/datasets/40160950115d555ef82e35496cc0a4d4) reached `ok`, is 238,287 bytes with 3,462 data lines and 9 columns, and previews GFF3 records, including CDS features with gene/locus/product attributes. Its sequence-region is `Wildtype 1 197394`, matching the 197,394-bp GenBank sequence length. Galaxy's metadata also carried a file-type warning (`gff`), so the correct GFF3 datatype is required for conversion.
  - GFF conversion: approved `gffread` 2.2.1.4+galaxy0 with GTF output and full attribute preservation was submitted from the original `gff` dataset. Galaxy started a [GFF-to-BED auto-conversion job](https://usegalaxy.eu/jobs/4838ba20a6d867650fd9605100735ee4/view) for the input; that converter is still running and the [gffread job](https://usegalaxy.eu/jobs/4838ba20a6d867657c2120ebea4cf80e/view) remains `new`. Do not use its [GTF output](https://usegalaxy.eu/datasets/40160950115d555e88cae61eef93ef8b) unless the conversion path is confirmed valid; it may have lost GFF attributes.
  - Corrective input: submitted a fresh server-side upload of the same source as [wildtype.gff3](https://usegalaxy.eu/datasets/40160950115d555e1f177b455dbd9974) ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765adced5c9dd7daa61/view)); upload is pending. Once verified, submit a new conversion proposal against this GFF3-typed dataset.
  - Additional requested output: retain the original annotated variant list unchanged, create a separate filtered list requiring at least 20 alternate-allele-supporting reads per variant, and report which original variants are absent from the filtered list.
  - Verification: confirm every upload reaches `ok`, inspect datatype/content and read/reference identifiers, validate the converted annotation against the reference sequence, then verify the workflow invocation and inspect the original annotated variant table/VCF, the separate filtered list, and the exact variants dropped. Interpret the 20-read threshold as alternate-allele support (not total depth).

```orbit-proposal
proposal_id: prop-mreqhs
step_anchor: mutant-variant-analysis
label: Convert wildtype GFF annotation to GTF
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/gffread/gffread/2.2.1.4+galaxy0","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
inputs: [{"slot":"input","src":"hda","id":"40160950115d555ef82e35496cc0a4d4"}]
overrides: [{"param":"gffs|gff_fmt","value":"gtf","rationale":"Produce the GTF annotation format required by the selected haploid variant-calling workflow."},{"param":"full_gff_attribute_preservation","value":true,"rationale":"Retain available GFF attributes such as gene identifiers and product annotations for downstream effect interpretation."}]
predicate: {"kind":"exists_with_ext","ext":"gtf","min_count":1}
assertions: []
template_digest: a4b99a217b76c2a2b2a81c72e2f951147ff62bba22884b77900f5d33b177eb68
created_at: 2026-11-30T14:58:02.253Z
spec_revision: 8782c5ccb34d6d38d96c213a5271c7adee0ff32575c778d25926e3c5e05f065f
```

```orbit-job
job_id: 4838ba20a6d867657c2120ebea4cf80e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Convert wildtype GFF annotation to GTF
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/gffread/gffread/2.2.1.4+galaxy0
submitted_at: 2026-11-30T15:00:11.268Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PFGYC415F8XSZZ0Q80AKZJ
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867657c2120ebea4cf80e","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/gffread/gffread/2.2.1.4+galaxy0","tool_version":"2.2.1.4+galaxy0"}]
```

```orbit-job
job_id: 4838ba20a6d867650fd9605100735ee4
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: "CONVERTER_gff_to_bed_0 (found on Galaxy)"
tool_id: CONVERTER_gff_to_bed_0
submitted_at: 2026-11-30T15:00:14.077Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:15:11.137Z
attempt_id: 01M8PFVSFWJFG12MMERZWY3AWP
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: unknown
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867650fd9605100735ee4","tool_id":"CONVERTER_gff_to_bed_0","state":"ok","outputs":[{"id":"40160950115d555e5065563db5058a94","ext":"bed"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765adced5c9dd7daa61
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: mutant-variant-analysis
label: Upload wildtype annotation as GFF3
tool_id: upload1
submitted_at: 2026-11-30T16:07:16.688Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PKBSDXRJWEH9G113EFYNG2
history_id: 11ac94870d0bb33aa21b3bf8aa854b2f
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765adced5c9dd7daa61","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-session
id: 01a22cec-c4fd-76b7-b11d-181c7a9cade4
started_at: 2026-11-30T14:48:35.551Z
ended_at: 2026-11-30T16:15:27.016Z
notebook: notebook.md
orphaned_active_steps: 0
```
