```orbit-job
job_id: 4838ba20a6d867656bdf5d5ff390e44a
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastqc-pair
label: Import forward FASTQ
tool_id: upload1
submitted_at: 2026-11-30T23:05:14.691Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:31:22.215Z
attempt_id: 01M8QB93P0PCK2AZTTFAVWQ6VJ
history_id: 11ac94870d0bb33a3596e090a0300c43
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867656bdf5d5ff390e44a","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e57e1c9cd66acc30d","ext":"fastq"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676548f97c7c5e47965a
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastqc-pair
label: Import reverse FASTQ
tool_id: upload1
submitted_at: 2026-11-30T23:05:15.334Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:20:52.363Z
attempt_id: 01M8QB94A6NHB06QRH1N4KNQ8P
history_id: 11ac94870d0bb33a3596e090a0300c43
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676548f97c7c5e47965a","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ead93cf8014f22663","ext":"fastq"}]}]
```

## Paired-read FastQC {#fastqc-pair}

Analysis date: 2026-12-01

- Target history: [rbai-bench pairs 1796079838850](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a3596e090a0300c43).
- Requested inputs: forward `bwa-mem-fastq1.fq` from the provided fastp test-data URL and reverse `bwa-mem-fastq2.fq` from the corresponding fastp test-data URL.
- Galaxy URL imports returned FASTQ datasets: [forward reads](https://usegalaxy.eu/datasets/40160950115d555e57e1c9cd66acc30d) (upload job [4838ba20a6d867656bdf5d5ff390e44a](https://usegalaxy.eu/jobs/4838ba20a6d867656bdf5d5ff390e44a/view)) and [reverse reads](https://usegalaxy.eu/datasets/40160950115d555ead93cf8014f22663) (upload job [4838ba20a6d8676548f97c7c5e47965a](https://usegalaxy.eu/jobs/4838ba20a6d8676548f97c7c5e47965a/view)). Both imports are now `ok`, datatype `fastq`, 54,696 bytes each and 396 metadata data lines / 99 reads each. Inspected previews show valid four-line FASTQ records with mate identifiers `/1` and `/2`, respectively.
- After approval `prop-5k9xhn`, ran [Zip collections](https://usegalaxy.eu/?tool_id=__ZIP_COLLECTION__) as job [4838ba20a6d867658799fccd32249b02](https://usegalaxy.eu/jobs/4838ba20a6d867658799fccd32249b02/view). Galaxy reported the job `ok`; it produced the [paired-read collection](https://usegalaxy.eu/collection/dc5cf21259d92a9a/sheet) (`paired`, 2 FASTQ elements). Latest verification confirms it is populated with exactly two elements, identifiers/order `forward` then `reverse`; both are `ok`, FASTQ, 54,696 bytes, and reference the correct read names. The source FASTQ previews and metadata support 99 valid four-line records per mate.
- The first approved [FastQC](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fdevteam%2Ffastqc%2Ffastqc%2F0.74%2Bgalaxy1) submission attempt returned a 400 validation error before job creation: a collection was supplied to the single-dataset input without the explicit map-over option. No Galaxy job was created. The approved proposal's intended behavior is one run per collection element; the corrected retry below encodes that same mapping with the explicit batch/map-over input form and retains FastQC defaults.
- Corrected retry used the explicit batch/map-over form to execute the same approved collection mapping with FastQC defaults. Galaxy accepted the one collection-level submission and created [forward FastQC job](https://usegalaxy.eu/jobs/4838ba20a6d8676515a69aa06d354a73/view) and [reverse FastQC job](https://usegalaxy.eu/jobs/4838ba20a6d8676568af739bf517cfb9/view); both were `new` at submission. Galaxy also created a paired [HTML reports collection](https://usegalaxy.eu/collection/d00b728ce91855fd/sheet) and paired [raw-data reports collection](https://usegalaxy.eu/collection/1c0a4e7a0e981ea1/sheet), each with two elements, currently pending job completion.
- Next: verify both FastQC jobs reach terminal success and inspect all four report datasets (HTML and text for forward and reverse), including non-empty content and report/sample identity.
- Verification: confirm both jobs complete successfully; verify both output collections contain exactly two non-empty reports with expected `forward`/`reverse` identifiers, HTML/text datatypes and readable report content.

```orbit-proposal
proposal_id: prop-5k9xhn
step_anchor: fastqc-pair
label: Pair forward and reverse FASTQ files
target: {"kind":"tool","tool_id":"__ZIP_COLLECTION__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a3596e090a0300c43
inputs: [{"slot":"input_forward","src":"hda","id":"40160950115d555e57e1c9cd66acc30d"},{"slot":"input_reverse","src":"hda","id":"40160950115d555ead93cf8014f22663"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 17cb823ba86126b47937f158adb566ce29ed26e144b51df867a658a854e6d61b
created_at: 2026-11-30T23:06:14.876Z
spec_revision: 7362b85858b64ac2c36240a69b54f81fc269b631f2dbff2b8c3ce5f59d23e6dd
```

```orbit-job
job_id: 4838ba20a6d867658799fccd32249b02
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastqc-pair
label: Pair forward and reverse FASTQ files
tool_id: __ZIP_COLLECTION__
submitted_at: 2026-11-30T23:06:34.028Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:06:50.826Z
attempt_id: 01M8QBBH5B7C7R5R2NRCKH8E56
history_id: 11ac94870d0bb33a3596e090a0300c43
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867658799fccd32249b02","tool_id":"__ZIP_COLLECTION__","tool_version":"1.0.0","state":"ok"}]
```

```orbit-proposal
proposal_id: prop-cbx6hk
step_anchor: fastqc-pair
label: Run FastQC on the paired reads
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a3596e090a0300c43
inputs: [{"slot":"input_file","src":"hdca","id":"dc5cf21259d92a9a"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 93bf01bc0603f3c7c25ca4f7f888bb3e733818c025729947d44e704dac9533c4
created_at: 2026-11-30T23:32:04.474Z
spec_revision: 65459d2095150ba4816d88a8dda586a5b39f4d2e2ed9a17011cd208daf79a4fa
```

```orbit-job
job_id: 4838ba20a6d8676515a69aa06d354a73
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastqc-pair
label: FastQC on forward reads
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1
submitted_at: 2026-11-30T23:33:09.314Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8QCW722EGTBJWJJD1HWGXHE
history_id: 11ac94870d0bb33a3596e090a0300c43
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d8676515a69aa06d354a73","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","tool_version":"0.74+galaxy1"}]
```

```orbit-job
job_id: 4838ba20a6d8676568af739bf517cfb9
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: fastqc-pair
label: FastQC on reverse reads
tool_id: toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1
submitted_at: 2026-11-30T23:33:09.314Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8QCW722EGTBJWJJD1HWGXHE
history_id: 11ac94870d0bb33a3596e090a0300c43
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d8676568af739bf517cfb9","tool_id":"toolshed.g2.bx.psu.edu/repos/devteam/fastqc/fastqc/0.74+galaxy1","tool_version":"0.74+galaxy1"}]
```

```orbit-session
id: 01a22eb3-bbb1-746f-8509-0dc838b7edce
started_at: 2026-11-30T23:04:33.998Z
ended_at: 2026-11-30T23:34:53.353Z
notebook: notebook.md
orphaned_active_steps: 0
```
