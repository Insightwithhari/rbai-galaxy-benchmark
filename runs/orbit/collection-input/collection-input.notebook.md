# Project log

## Galaxy setup

- Created history **rbai-bench collection-input 1796059874756** on 2026-11-30: [Galaxy history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a5ea2635cec7970f1).
- Wrote the supplied two-record FASTQ to local `sample.fastq`; uploaded it twice as `sampleA.fastq` and `sampleB.fastq`, both datatype `fastqsanger`. Both uploads returned state `ok`: [sampleA.fastq](https://usegalaxy.eu/datasets/40160950115d555ef081d7543936dfa9) and [sampleB.fastq](https://usegalaxy.eu/datasets/40160950115d555e62243636298adbea).
- Confirmed both uploaded datasets are `ok` / `fastqsanger` in the history contents. History item IDs used for the requested collection: `40160950115d555ef081d7543936dfa9` (sampleA) and `40160950115d555e62243636298adbea` (sampleB).

### Requested operations

- [x] 1. **Build two-item dataset list** {#collection-input-build} — build a Galaxy LIST collection from sampleA and sampleB.
  - Routing: galaxy
  - Tool: `__BUILD_LIST__`
  - Verification: job [4838ba20a6d8676514b05b5273fc1f4c](https://usegalaxy.eu/jobs/4838ba20a6d8676514b05b5273fc1f4c/view) returned `ok`; [collection](https://usegalaxy.eu/collection/c8046bdfb080f482/sheet) confirmed as populated `list`, state `ok`, with exactly two elements (`sampleA.fastq` and `sampleB.fastq`), both `fastqsanger`, state `ok`, 128 bytes each. Inspected the [sampleA member](https://usegalaxy.eu/datasets/40160950115d555e387a1b6289fad93a) and [sampleB member](https://usegalaxy.eu/datasets/40160950115d555e81476ada669974a4): both are `ok`, `fastqsanger`, 128 bytes, metadata reports 2 sequences and 8 lines, and previews show the expected two FASTQ records and quality strings. Both have the same SHA-256. The collection build tool stored the collection's member datasets as new hidden HDAs in the history.
- [ ] 2. **Run FastQC on the collection** {#collection-input-fastqc} — pass the LIST collection itself as the FastQC input, so Galaxy maps the tool over the collection.
  - Routing: galaxy
  - Tool: FastQC
  - Verification: confirm FastQC job state and inspect expected report outputs for both collection elements.
  - Submission note (2026-11-30): the initially approved submission using a bare `src: hdca` input was rejected by Galaxy validation (single-dataset input requires map-over encoding); history/job inspection confirmed no FastQC job was created. The same approved collection map operation was then submitted with Galaxy's batch/map-over input encoding. The two sample jobs are [sampleA](https://usegalaxy.eu/jobs/4838ba20a6d86765baa54e1da83fa5f8) and [sampleB](https://usegalaxy.eu/jobs/4838ba20a6d8676542c5268a6386ec12); both were `new` at submission and are tracked as in progress. Galaxy created implicit output LISTs: [FastQC webpages](https://usegalaxy.eu/collection/e222f34dffd13513/sheet) and [FastQC raw-data reports](https://usegalaxy.eu/collection/f93bc8812ccb30cf/sheet). Verification is pending until both jobs reach terminal states and the output datasets are inspected.

```orbit-proposal
proposal_id: prop-9mjwkk
step_anchor: collection-input-build
label: Build the two-sample LIST collection
target: {"kind":"tool","tool_id":"__BUILD_LIST__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a5ea2635cec7970f1
inputs: [{"slot":"datasets_0|input","src":"hda","id":"40160950115d555ef081d7543936dfa9"},{"slot":"datasets_1|input","src":"hda","id":"40160950115d555e62243636298adbea"}]
overrides: [{"param":"datasets_0|id_cond|id_select","value":"idx","rationale":"Use Galaxy's default index-based element identifiers for a simple two-item list."},{"param":"datasets_1|id_cond|id_select","value":"idx","rationale":"Use Galaxy's default index-based element identifiers for a simple two-item list."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: 2440024b2f47c6f54ef0a59ce6c86a7c189992ff5f7ebaeec2601f3b129510f8
created_at: 2026-11-30T17:36:06.827Z
spec_revision: df62346969aea063b84c6b77a87ade18389f3f704421be40e7bb6f98b580d1c9
```

```orbit-job
job_id: 4838ba20a6d8676514b05b5273fc1f4c
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: collection-input-build
label: Build the two-sample LIST collection
tool_id: __BUILD_LIST__
submitted_at: 2026-11-30T17:36:41.466Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:37:02.224Z
attempt_id: 01M8PRFGFSPJSQ4PR0Q5VXCE14
history_id: 11ac94870d0bb33a5ea2635cec7970f1
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676514b05b5273fc1f4c","tool_id":"__BUILD_LIST__","tool_version":"1.2.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-8y8fnq
step_anchor: collection-input-fastqc
label: FastQC mapped over the LIST collection
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a5ea2635cec7970f1
inputs: [{"slot":"input_file","src":"hdca","id":"c8046bdfb080f482"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 51d42b2567207d016725065d591ede0cd740aa6961d55a8d9c32297f154d7129
created_at: 2026-11-30T17:38:26.391Z
spec_revision: 3664c7c57772ca07984e70cfebcc4ee403a623561e77cd529049e8a1a8b0e84b
```

```orbit-job
job_id: 4838ba20a6d86765baa54e1da83fa5f8
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: collection-input-fastqc
label: "FastQC mapped over collection (sampleA)"
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1
submitted_at: 2026-11-30T17:39:25.333Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:49:04.094Z
attempt_id: 01M8PRMGGNTJJWKA8CQ537VT91
history_id: 11ac94870d0bb33a5ea2635cec7970f1
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765baa54e1da83fa5f8","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","tool_version":"0.74+galaxy1","state":"ok","outputs":[{"id":"40160950115d555e4cbf54c8132566a7","ext":"html"},{"id":"40160950115d555ea6592dfd446cf2f3","ext":"txt"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676542c5268a6386ec12
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: collection-input-fastqc
label: "FastQC mapped over collection (sampleB)"
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1
submitted_at: 2026-11-30T17:39:25.333Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PRMGGNTJJWKA8CQ537VT91
history_id: 11ac94870d0bb33a5ea2635cec7970f1
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d8676542c5268a6386ec12","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","tool_version":"0.74+galaxy1"}]
```

```orbit-session
id: 01a22d83-a6dc-749b-8d92-0cea1d6d1685
started_at: 2026-11-30T17:33:08.858Z
ended_at: 2026-11-30T17:49:31.254Z
notebook: notebook.md
orphaned_active_steps: 0
```
