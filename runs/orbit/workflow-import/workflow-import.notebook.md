```orbit-job
job_id: 4838ba20a6d86765130b3c2919b3f7a9
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: beer-kron
label: Upload Nanopore beer FASTQ
tool_id: upload1
submitted_at: 2026-11-30T15:07:56.444Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PFZ4MVZEPTDE6XCFFY848Z
history_id: 11ac94870d0bb33a9c2d00d0e096da20
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765130b3c2919b3f7a9","tool_id":"upload1","tool_version":"1.1.7"}]
```

## Beer Nanopore Kron taxonomy profiling {#beer-kron}

Target history: [rbai-bench workflow-import 1796050949365](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a9c2d00d0e096da20). The published workflow is [Taxonomy Profiling and Visualization with Kron (release v0.2)](https://usegalaxy.eu/published/workflow?id=5df794ca6bc89af2).

- Requested input: Nanopore beer reads from the supplied Zenodo FASTQ URL, as a one-sample list collection.
- Requested Kraken2 database: Prebuilt Refseq indexes: PlusPF (2024-01-12), Galaxy option value `2024-07-15T185612Z_standard_prebuilt_pluspf_2024-01-12`.
- Galaxy URL upload submitted; dataset [beer_nanopore_ABJ044.fastq](https://usegalaxy.eu/datasets/40160950115d555e8dd8555e155b3db1) is queued (FASTQ; upload job [4838ba20a6d86765130b3c2919b3f7a9](https://usegalaxy.eu/jobs/4838ba20a6d86765130b3c2919b3f7a9/view)). After upload completes, verify the FASTQ and build/verify the one-element list collection before workflow invocation.
- Verification target: confirm the collection has exactly one successful FASTQ member; then verify workflow terminal status and inspect Kraken2 report and Kron visualization outputs.

```orbit-session
id: 01a22cfc-01ef-7391-9993-6166074d5dd5
started_at: 2026-11-30T15:05:48.097Z
ended_at: 2026-11-30T16:06:25.857Z
notebook: notebook.md
orphaned_active_steps: 0
```
