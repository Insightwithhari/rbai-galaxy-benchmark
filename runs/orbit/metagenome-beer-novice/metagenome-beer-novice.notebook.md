# Ale metagenome: yeast composition

## Analysis objective
Identify yeast taxa and estimate their read-based relative abundance from the Nanopore DNA reads in [ABJ044 FASTQ](https://zenodo.org/record/7093173/files/ABJ044_c38189e89895cdde6770a18635db438c8a00641b.fastq), working in the [rbai-bench beer history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33acbf6c23b39be5f33).

## Execution

- [ ] 1. **Classify Nanopore reads and summarize yeast abundance** {#ale-yeast-step-1} — select a Galaxy taxonomic classifier/database compatible with the long-read FASTQ; interpret abundance as read-based estimates, not biomass.
  - Routing: Galaxy
  - Verification: confirm the FASTQ upload is `ok` and valid; poll classification job to terminal state; inspect taxonomy report and abundance output, including yeast taxa and their estimated proportions.
  - Upload: submitted server-side URL import as `fastqsanger` to the [rbai-bench beer history](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33acbf6c23b39be5f33). Galaxy returned dataset HDA `40160950115d555efb0288eab5ddd5fb` ([ABJ044_nanopore.fastq](https://usegalaxy.eu/datasets/40160950115d555efb0288eab5ddd5fb)) and job `4838ba20a6d86765d6d9ee5b42d689dd` ([upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765d6d9ee5b42d689dd/view)); at last inspection, upload job was running and the HDA was not yet ready.

```orbit-job
job_id: 4838ba20a6d86765d6d9ee5b42d689dd
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: ale-yeast-step-1
label: Upload ABJ044 nanopore FASTQ
tool_id: upload1
submitted_at: 2026-11-30T15:00:19.027Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PFH5YKQF3AYM7NNE00J3MA
history_id: 11ac94870d0bb33acbf6c23b39be5f33
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765d6d9ee5b42d689dd","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-session
id: 01a22cf3-f317-7331-adaf-bda5202b75a7
started_at: 2026-11-30T14:57:21.955Z
ended_at: 2026-11-30T16:27:57.196Z
notebook: notebook.md
orphaned_active_steps: 0
```
