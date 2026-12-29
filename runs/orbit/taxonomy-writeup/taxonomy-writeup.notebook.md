# Ale DNA taxonomic profiling

## Work log

- [ ] 1. **Prepare reads and select community workflow** {#plan-a-step-1} — upload the Nanopore FASTQ, apply the GTN beer tutorial's read preparation, and run the IWC Taxonomy Profiling and Visualization with Krona workflow.
  - Verification: confirm the FASTQ and preprocessed reads are valid; inspect the workflow invocation, yeast-species table, Krona chart, and RO-Crate in this history; verify the history page embeds the outputs and identifies the invocation.

The requested Galaxy history is [rbai-bench taxonomy-writeup 1796049975830](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a10e9e379651829b1). The IWC workflow is [Taxonomy Profiling and Visualization with Krona](https://usegalaxy.eu/?tool_id=workflow%2Fgithub.com%2Fiwc-workflows%2Ftaxonomy-profiling-and-visualization-with-krona%2Fmain) (IWC TRS: `#workflow/github.com/iwc-workflows/taxonomy-profiling-and-visualization-with-krona/main`; Kraken2 classification, report conversion, Krona chart). Its input requires a collection of preprocessed reads plus a Kraken database selection; uploaded read dataset: [ABJ044_nanopore_ale.fastq](https://usegalaxy.eu/datasets/40160950115d555e195d0ec693642802).

The Galaxy URL upload was submitted to the requested history and is currently running; job: [upload job](https://usegalaxy.eu/jobs/4838ba20a6d867659592626c7d4201c3). The input ID was confirmed in the history contents this turn; datatype is `fastqsanger`.

The exact dataset and ale-beer goal match the GTN tutorial [Identification of the micro-organisms in a beer using Nanopore sequencing](https://training.galaxyproject.org/topics/microbiome/tutorials/beer-data-analysis/tutorial.html). That reviewed tutorial recommends Porechop adapter/chimera removal and fastp filtering (qualified Phred 10, adapter trimming disabled after Porechop, polyG tail trimming disabled) before Kraken2, then selects a fungi-inclusive PlusPF database. IWC workflow import is [Taxonomy Profiling and Visualization with Krona](https://usegalaxy.eu/published/workflow?id=ab257588cb017d07) (stored workflow ID `ab257588cb017d07`). Its inputs are a list collection of preprocessed FASTQ reads and a Kraken database; it produces Kraken outputs/report, a Krona-ready taxonomic table, and an interactive Krona chart. Planned database: the current prebuilt RefSeq PlusPF option, to capture fungal taxa.

```orbit-job
job_id: 4838ba20a6d867659592626c7d4201c3
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Upload ABJ044 Nanopore reads
tool_id: upload1
submitted_at: 2026-11-30T14:50:13.607Z
status: in_progress
summary: "URL upload to requested history; FASTQ dataset id 40160950115d555e195d0ec693642802"
server_verified: true
attempt_id: 01M8PEYPQ684YD9BBTT5G53SMC
history_id: 11ac94870d0bb33a10e9e379651829b1
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d867659592626c7d4201c3","tool_id":"upload1","tool_version":"1.1.7"}]
```

```orbit-proposal
proposal_id: prop-8aw88t
step_anchor: plan-a-step-1
label: Porechop adapter and chimera removal
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/porechop/porechop/0.2.4+galaxy0","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a10e9e379651829b1
inputs: [{"slot":"input_file","src":"hda","id":"40160950115d555e195d0ec693642802"}]
overrides: [{"param":"format","value":"fastq","rationale":"The reviewed GTN beer-analysis tutorial specifies FASTQ output so fastp can apply its subsequent quality filter without converting the reads to FASTA."}]
predicate: {"kind":"exists_with_ext","ext":"fastq","min_count":1}
assertions: []
template_digest: d8c28290dd75c94798f6ec23f5d0e41e2f95ca241c98113dc7841524560033b2
created_at: 2026-11-30T14:57:37.115Z
spec_revision: 54bab5989fc85bfa648ab6fc9582c574767ac88671a55d6ee7dd336e9797ee74
```

```orbit-job
job_id: 4838ba20a6d86765c440d29b5c74a40e
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Porechop adapter and chimera removal
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/porechop/porechop/0.2.4+galaxy0
submitted_at: 2026-11-30T14:58:37.267Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PFE2JK39N6W6Z4PHT236KQ
history_id: 11ac94870d0bb33a10e9e379651829b1
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765c440d29b5c74a40e","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/porechop/porechop/0.2.4+galaxy0","tool_version":"0.2.4+galaxy0"}]
```

Approved proposal `prop-8aw88t` was submitted via Galaxy as [Porechop job](https://usegalaxy.eu/jobs/4838ba20a6d86765c440d29b5c74a40e). It is still running; its pending output is [Porechop trimmed FASTQ](https://usegalaxy.eu/datasets/40160950115d555e3b48338cf0417dc0). No results are verified yet.

```orbit-session
id: 01a22cec-3d74-77cd-baad-778b9028b22d
started_at: 2026-11-30T14:47:45.080Z
ended_at: 2026-11-30T16:48:30.194Z
notebook: notebook.md
orphaned_active_steps: 0
```
