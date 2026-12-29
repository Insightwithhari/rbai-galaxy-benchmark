```orbit-job
job_id: 4838ba20a6d8676584788b68c0a000d7
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: "Upload https://zenodo.org/record/582600/files/mutant_R1.fastq"
tool_id: upload1
submitted_at: 2026-11-30T14:54:34.584Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:04:18.095Z
attempt_id: 01M8PF6NJR6ANRW32MFFGN2MWQ
history_id: 11ac94870d0bb33aa107f45df2b62dda
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676584788b68c0a000d7","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ee68438dea00dbf6e","ext":"fastqsanger"}]}]
```

```orbit-job
job_id: 4838ba20a6d867657f7e75db22ad4316
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: "Upload https://zenodo.org/record/582600/files/mutant_R2.fastq"
tool_id: upload1
submitted_at: 2026-11-30T14:54:35.528Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:04:42.070Z
attempt_id: 01M8PF6PG8Z061CJ95J4JXA26W
history_id: 11ac94870d0bb33aa107f45df2b62dda
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867657f7e75db22ad4316","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e492eed05ff823beb","ext":"fastqsanger"}]}]
```

## Bacterial mutant variant analysis

- Target history: [rbai-bench variants-writeup 1796050166297](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33aa107f45df2b62dda).
- Selected the IWC-reviewed [Generic variation analysis on WGS PE data](https://usegalaxy.eu/published/workflow?id=2da4d5dc056aa0ea) because its documented inputs are paired FASTQ collection + annotated GenBank and it maps paired reads, calls variants with LoFreq, and annotates effects with SnpEff.
- Imported the curated workflow. All three source datasets now pass initial state/format/content checks: [mutant R1 FASTQ](https://usegalaxy.eu/datasets/40160950115d555ee68438dea00dbf6e) is `ok`, `fastqsanger`, 4,137,809 bytes, SHA-256 `d9cb8160db0120d55050d54e1736cd5f6fdbbae805e4b7272d4105947cf3030a`; [mutant R2 FASTQ](https://usegalaxy.eu/datasets/40160950115d555e492eed05ff823beb) is `ok`, `fastqsanger`, 4,137,809 bytes, SHA-256 `5af506f62a9ef895bb859cae8e3ee1a37aa44188f4ce3ead8edc017ad4c741d0`; previews show valid FASTQ header/sequence/plus/quality lines. [Wildtype GenBank](https://usegalaxy.eu/datasets/40160950115d555ecac4a161ef6fbd61) is `ok`, `genbank`, 399,730 bytes, 5,750 lines; preview identifies *Staphylococcus aureus* strain WT, 197,394-bp DNA with feature annotations and Prokka provenance; SHA-256 `c378ab6fafa6baa214558263f3f0f4e40eb44a5e69d171c402c136ad0a852b7a`. First three read-name roots match across mates (`mutant-no_snps.gff-24960`, `-24958`, `-24956`), with `/1` in R1 and `/2` in R2.
- Next: prepare the `list:paired` collection and verify its members; then propose the IWC workflow invocation for approval. Analysis results are pending.

```orbit-job
job_id: 4838ba20a6d86765f2d21eddcc841045
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: "Upload https://zenodo.org/record/582600/files/wildtype.gbk"
tool_id: upload1
submitted_at: 2026-11-30T14:54:35.758Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:20:17.566Z
attempt_id: 01M8PF6PQEW9JNZCZJJ8X9BFEK
history_id: 11ac94870d0bb33aa107f45df2b62dda
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765f2d21eddcc841045","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ecac4a161ef6fbd61","ext":"genbank"}]}]
```

### Paired-read collection preparation {#bacterial-mutant-paired-reads}

- Verification evidence before pairing: both FASTQ datasets are `ok` / `fastqsanger`, equal size (4,137,809 bytes each), non-empty previews have valid four-line FASTQ structure, and the first three read-name roots correspond with `/1` in R1 and `/2` in R2. The reference GenBank is also `ok`, non-empty, and identifies the expected *S. aureus* WT genome and annotated features.
- Ran Galaxy [`__ZIP_COLLECTION__`](https://usegalaxy.eu/?tool_id=__ZIP_COLLECTION__) [job](https://usegalaxy.eu/jobs/4838ba20a6d8676503d38a62a5ee5b74/view) (approved proposal `prop-cbza45`) to create the [paired-read collection](https://usegalaxy.eu/collection/5e530a7fa2e14745/sheet). Verified job `ok`; collection is populated and `ok`, type `paired`, with exactly two `ok` members: `forward` and `reverse`, both `fastqsanger`, each 4,137,809 bytes.
- The imported workflow template requires `list:paired`, while ZIP produced `paired`. The approved [`__NEST__` job](https://usegalaxy.eu/jobs/4838ba20a6d8676548111f70947b540d/view) completed, but its [output collection](https://usegalaxy.eu/collection/332b57eb955e50ca/sheet) is `list:list` (two singleton lists, one for each mate), not the required shape; this output will not be used downstream. No failure was reported by Galaxy, but the requested collection-shape check did not pass.
- Correction: `__NEST__` is not appropriate here because it treats the paired members as separate lists. The supported `__APPLY_RULES__` recipe will retain the original `paired` collection, extract `identifier0` (`forward`/`reverse`), add the sample label `mutant`, then map `list_identifiers` on the sample column and `paired_identifier` on the direction column. This should produce `list:paired`; verify both nested elements and mate labels before workflow use. The incorrect `list:list` output is preserved but will not be used.
- Next: propose this Apply Rules transformation for approval, then verify its output before proposing the workflow invocation.

## Reporting and provenance request (2026-11-30)

- Requested: create a Galaxy page attached to the target history with the called differences, gene effects, workflow invocation/settings, and preserve that run's RO-Crate in the history for publication.
- Status check: source inputs and the ZIP-produced `paired` collection are verified. The attempted nesting output is `list:list`, so a compatible `list:paired` input still needs to be built. No workflow invocation, variant result, Galaxy report page, or invocation RO-Crate exists yet.
- Next: propose the `__APPLY_RULES__` collection transformation for approval, verify the `list:paired` output, then present the workflow run proposal for approval, invoke and verify outputs, determine how to retain the invocation RO-Crate in the history, and create the results page with real output links and recorded settings. No result or page is marked complete before verification.

```orbit-proposal
proposal_id: prop-cbza45
step_anchor: bacterial-mutant-paired-reads
label: Pair mutant R1/R2 FASTQs
target: {"kind":"tool","tool_id":"__ZIP_COLLECTION__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33aa107f45df2b62dda
inputs: [{"slot":"input_forward","src":"hda","id":"40160950115d555ee68438dea00dbf6e"},{"slot":"input_reverse","src":"hda","id":"40160950115d555e492eed05ff823beb"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 17cb823ba86126b47937f158adb566ce29ed26e144b51df867a658a854e6d61b
created_at: 2026-11-30T16:07:38.647Z
spec_revision: 84e9c75ced4865972850b7355a36e950678daf2086973aaf78afb499d30e87b6
```

```orbit-job
job_id: 4838ba20a6d8676503d38a62a5ee5b74
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: bacterial-mutant-paired-reads
label: Pair mutant R1/R2 FASTQs
tool_id: __ZIP_COLLECTION__
submitted_at: 2026-11-30T16:09:47.664Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:10:21.320Z
attempt_id: 01M8PKGCW4JHEW3VVVQQD7FK98
history_id: 11ac94870d0bb33aa107f45df2b62dda
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676503d38a62a5ee5b74","tool_id":"__ZIP_COLLECTION__","tool_version":"1.0.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-k94htg
step_anchor: bacterial-mutant-paired-reads
label: "Nest paired reads as list:paired"
target: {"kind":"tool","tool_id":"__NEST__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33aa107f45df2b62dda
inputs: [{"slot":"input","src":"hdca","id":"5e530a7fa2e14745"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: cdfd5bebbf4b4265b5fa55596a16ef5a7d170600840e54c327055163967a3437
created_at: 2026-11-30T16:11:59.762Z
spec_revision: 700576c00157e6d9f8a4bc57558aedb34cced13c0f39de1c5417052d261e6694
```

```orbit-job
job_id: 4838ba20a6d8676548111f70947b540d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: bacterial-mutant-paired-reads
label: "Nest paired reads as list:paired"
tool_id: __NEST__
submitted_at: 2026-11-30T16:12:48.749Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T16:13:04.095Z
attempt_id: 01M8PKNXP3Q0M8N7H8PTAM8XVW
history_id: 11ac94870d0bb33aa107f45df2b62dda
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676548111f70947b540d","tool_id":"__NEST__","tool_version":"1.0.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-7zqy25
step_anchor: bacterial-mutant-paired-reads
label: "Build list:paired collection from mutant FASTQs"
target: {"kind":"tool","tool_id":"__APPLY_RULES__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33aa107f45df2b62dda
inputs: [{"slot":"input","src":"hdca","id":"5e530a7fa2e14745"}]
overrides: [{"param":"rules","value":{"rules":[{"type":"add_column_metadata","value":"identifier0"},{"type":"add_column_value","value":"mutant"}],"mapping":[{"type":"list_identifiers","columns":[2]},{"type":"paired_identifier","columns":[1]}]},"rationale":"Rebuild the paired collection as list:paired by keeping the existing forward/reverse identifier as the paired level and adding the single sample label 'mutant' as the outer list identifier; this is the required collection type for the IWC workflow."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: ca49c06d9f2eba2828c5f2932010d786a4763bff42540aac98cbb6f99fc59d93
created_at: 2026-11-30T16:16:49.693Z
spec_revision: cf6fdde298f17b485de908203b5e5d4eab5181db34f7fbe7b9f4d8bebef7bb4b
```

```orbit-session
id: 01a22cef-cd2d-75ac-aaa9-ff8e47b03b2d
started_at: 2026-11-30T14:52:28.433Z
ended_at: 2026-11-30T16:18:17.197Z
notebook: notebook.md
orphaned_active_steps: 0
```
