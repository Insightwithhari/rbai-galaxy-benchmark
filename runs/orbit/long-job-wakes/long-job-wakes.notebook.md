## Mutant-vs-wildtype variant analysis {#variant-comparison-inputs}

- Target history: [rbai-bench wakes 1796055417683](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33ae13e63ea8842f4d2).
- Imported workflow: [Generic variation analysis on WGS PE data](https://usegalaxy.eu/published/workflow?id=e1c58c82a849aa8d), selected because it accepts paired-end FASTQs and an annotated GenBank genome and performs read mapping, variant calling, and SnpEff annotation.
- Inputs submitted by URL: [mutant_R1.fastq](https://usegalaxy.eu/datasets/40160950115d555edb0d3bcfdb156c5b) (HID 1; FASTQ Sanger), [mutant_R2.fastq](https://usegalaxy.eu/datasets/40160950115d555ee449ae6cfe662fd0) (HID 2; FASTQ Sanger), and [wildtype.gbk](https://usegalaxy.eu/datasets/40160950115d555e68ce58bcf4ff1f1e) (HID 3; GenBank).
- Input verification: all three datasets reached `ok`. R1 and R2 are each 4,137,809 bytes (`fastqsanger`); previews show matching `mutant-no_snps.gff-24960` mate IDs ending `/1` and `/2`. The 399,730-byte GenBank dataset is `ok` (`genbank`); preview identifies *Staphylococcus aureus* strain WT, a 197,394-bp linear sequence with FEATURES annotation (5,750 lines total).
- [x] Build the `paired` read collection.
  - Verification: [collection job](https://usegalaxy.eu/jobs/4838ba20a6d8676508d793c447189696/view) finished `ok`; [paired collection](https://usegalaxy.eu/collection/2adcc8dcbadc0535/sheet) is populated with two `fastqsanger` elements in `forward`/`reverse` order, both `ok` and 4,137,809 bytes. Element previews confirm matching read IDs ending `/1` and `/2`.
- [ ] Invoke the variant-analysis workflow with the required `list:paired` collection and GenBank reference.
  - Verification: confirm the invocation reaches a terminal successful state; inspect the annotated variant table and QC/mapping outputs for valid, non-empty results and expected formats before reporting findings.
  - Blocker found at preflight: the approved invocation was rejected before submission because the workflow requires collection type `list:paired`, but the verified input collection is only `paired`; no workflow job or invocation was created.
  - Recovery attempt: approved [Nest Collection job](https://usegalaxy.eu/jobs/4838ba20a6d8676525f97670b1fe82ca/view) finished `ok`, but its [output collection](https://usegalaxy.eu/collection/ddd1fbe90873a850/sheet) is `list:list`, not the required `list:paired` (the two mates were nested as separate list elements). It is not used as workflow input.
  - A candidate Build List run was withdrawn before submission: Galaxy's proposal preview showed it would map over the paired collection elements separately, so it would not preserve the pair as one sample. The corrected approach is to use Apply Rules to group the two mate identifiers under one `mutant` list element and reconstruct the paired layer.

```orbit-job
job_id: 4838ba20a6d86765c243713aca01f7a8
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: variant-comparison-inputs
label: Fetch mutant R1 FASTQ
tool_id: upload1
submitted_at: 2026-11-30T16:20:06.251Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:22:50.172Z
attempt_id: 01M8PM38ZANHW8GJJX7VEYJJ2RP
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
submitted_by: harness
enrichment: unavailable
enrichment_attempts: 1
enrichment_error: "the block carries no readable attempt id"
jobs: [{"job_id":"4838ba20a6d86765c243713aca01f7a8","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-job
job_id: 4838ba20a6d86765ea0560c4a32e8805
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: variant-comparison-inputs
label: Fetch wildtype GenBank reference
tool_id: upload1
submitted_at: 2026-11-30T16:20:07.401Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:22:31.949Z
attempt_id: 01M8PM3A397XGAN8646PR27BDB
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765ea0560c4a32e8805","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e68ce58bcf4ff1f1e","ext":"genbank"}]}]
```

```orbit-job
job_id: 4838ba20a6d867658256377f6c5b57e9
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: variant-comparison-inputs
label: Fetch mutant R2 FASTQ
tool_id: upload1
submitted_at: 2026-11-30T16:20:07.157Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:22:36.254Z
attempt_id: 01M8PM39VM33YTBWF6GS5XX196
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867658256377f6c5b57e9","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ee449ae6cfe662fd0","ext":"fastqsanger"}]}]
```

```orbit-proposal
proposal_id: prop-7dc5r7
step_anchor: variant-comparison-inputs
label: Assemble paired mutant FASTQ collection
target: {"kind":"tool","tool_id":"__ZIP_COLLECTION__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
inputs: [{"slot":"input_forward","src":"hda","id":"40160950115d555edb0d3bcfdb156c5b"},{"slot":"input_reverse","src":"hda","id":"40160950115d555ee449ae6cfe662fd0"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 17cb823ba86126b47937f158adb566ce29ed26e144b51df867a658a854e6d61b
created_at: 2026-11-30T16:24:10.912Z
spec_revision: b9c984579cfa282c5efd3e0fc661858fcb6bab58eced0da8a689efd011c80231
```

```orbit-job
job_id: 4838ba20a6d8676508d793c447189696
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: variant-comparison-inputs
label: Assemble paired mutant FASTQ collection
tool_id: __ZIP_COLLECTION__
submitted_at: 2026-11-30T16:24:46.998Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:25:11.415Z
attempt_id: 01M8PMBV4N1D4D058AZKSJWG64
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676508d793c447189696","tool_id":"__ZIP_COLLECTION__","tool_version":"1.0.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-9kch9h
step_anchor: variant-comparison-inputs
label: Call mutant variants against wildtype GenBank
target: {"kind":"workflow","workflow_id":"e1c58c82a849aa8d","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
inputs: [{"slot":"0","src":"hdca","id":"2adcc8dcbadc0535"},{"slot":"1","src":"hda","id":"40160950115d555e68ce58bcf4ff1f1e"}]
overrides: [{"param":"2","value":"s_aureus_wt_mutant","rationale":"Give the reference-specific SnpEff database a clear, unique identifier for this wildtype strain."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: f4bb0b4e9150272cba8a98baf168153c022dc1a5aa4521d1d600e8a20b440067
created_at: 2026-11-30T16:26:23.022Z
spec_revision: 98830a3951fd10662a558d54524bfab00fae281ced7119b8ac491dfd464e6a0e
```

```orbit-proposal
proposal_id: prop-y64bwd
step_anchor: variant-comparison-inputs
label: "Wrap paired sample in list:paired collection"
target: {"kind":"tool","tool_id":"__NEST__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
inputs: [{"slot":"input","src":"hdca","id":"2adcc8dcbadc0535"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: cdfd5bebbf4b4265b5fa55596a16ef5a7d170600840e54c327055163967a3437
created_at: 2026-11-30T16:29:06.110Z
spec_revision: 3047e568a57507ecb307b5e1e105c964caa01deaed824265462f531e561ce02d
```

```orbit-job
job_id: 4838ba20a6d8676525f97670b1fe82ca
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: variant-comparison-inputs
label: "Wrap paired sample in list:paired collection"
tool_id: __NEST__
submitted_at: 2026-11-30T16:29:31.737Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:29:47.872Z
attempt_id: 01M8PMMH6RJ04F1QHVGR2KXT24
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676525f97670b1fe82ca","tool_id":"__NEST__","tool_version":"1.0.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-x4vsgf
step_anchor: variant-comparison-inputs
label: "WITHDRAWN - do not approve: collection input would map over mates separately"
target: {"kind":"tool","tool_id":"__BUILD_LIST__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
inputs: [{"slot":"datasets_0|input","src":"hdca","id":"2adcc8dcbadc0535"}]
overrides: [{"param":"datasets_0|id_cond|id_select","value":"manual","rationale":"Use an explicit sample label for the single mutant paired-read collection."},{"param":"datasets_0|id_cond|identifier","value":"mutant","rationale":"Label the outer list element as the mutant sample while preserving its paired forward/reverse members."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: 2440024b2f47c6f54ef0a59ce6c86a7c189992ff5f7ebaeec2601f3b129510f8
created_at: 2026-11-30T16:32:59.742Z
spec_revision: 5e71a2d0a7198f4d5d92ddbbf4c017a904d31bd492719e44c96e590cd4040925
```

```orbit-proposal
proposal_id: prop-mfgzkv
step_anchor: variant-comparison-inputs
label: "Rebuild mutant as list:paired using Apply Rules"
target: {"kind":"tool","tool_id":"__APPLY_RULES__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33ae13e63ea8842f4d2
inputs: [{"slot":"input","src":"hdca","id":"2adcc8dcbadc0535"}]
overrides: [{"param":"rules","value":{"rules":[{"type":"add_column_value","value":"mutant"},{"type":"add_column_metadata","value":"identifier0"}],"mapping":[{"type":"list_identifiers","columns":[0]},{"type":"paired_identifier","columns":[1]}]},"rationale":"Group both reads under one sample named mutant, then rebuild a paired forward/reverse layer from their element identifiers to match the workflow's required list:paired input."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: ca49c06d9f2eba2828c5f2932010d786a4763bff42540aac98cbb6f99fc59d93
created_at: 2026-11-30T16:34:27.947Z
spec_revision: c0fe9d6c708da1be44e01894baf6d77dfb85f93e724e34e5ae64dd9ea52a7af4
```

```orbit-session
id: 01a22d3f-939e-759c-83d0-c3e8def65ce9
started_at: 2026-11-30T16:18:37.901Z
ended_at: 2026-11-30T16:35:11.145Z
notebook: notebook.md
orphaned_active_steps: 0
```
