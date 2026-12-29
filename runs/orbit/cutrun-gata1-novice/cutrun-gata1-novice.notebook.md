# GATA1 CUT&RUN analysis

Analysis date: 2026-11-30

Target history: [rbai-bench cutrun 1796059855172](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33affc78a7d65877d85)

Input data supplied by the user:

- Replicate 1 R1: [Rep1_R1.fastq](https://zenodo.org/record/6823059/files/Rep1_R1.fastq)
- Replicate 1 R2: [Rep1_R2.fastq](https://zenodo.org/record/6823059/files/Rep1_R2.fastq)
- Replicate 2 R1: [Rep2_R1.fastq](https://zenodo.org/record/6823059/files/Rep2_R1.fastq)
- Replicate 2 R2: [Rep2_R2.fastq](https://zenodo.org/record/6823059/files/Rep2_R2.fastq)
- Published GATA1 ChIP-seq peak set: [chip_seq_peaks.bed](https://zenodo.org/record/6823059/files/chip_seq_peaks.bed)

## Plan A: GATA1 CUT&RUN binding sites [remote]

Identify hg38 GATA1 binding sites reproducible across both biological replicates and compare the shared sites with the supplied published ChIP-seq peak set.

### Steps

- [x] 1. **Import and validate inputs** {#plan-a-step-1} — fetch four FASTQs and the published BED into the target history
  - Routing: galaxy
  - Tool: Galaxy URL upload
  - Verification: all five uploads reached `ok`; inspect datatype, size, pairing identifiers, and BED structure; establish the BED coordinate-build provenance before comparison.
  - Verification evidence: all four FASTQs are `fastqsanger` and `ok` (Rep1 files 38,489,298 bytes each; Rep2 files 38,410,550 bytes each). Their previews show paired read IDs from SRR10044669 (Rep1) and SRR10044670 (Rep2), with 42-nt reads. The ChIP peak file is `bed`, `ok`, 16,385,602 bytes, about 208.6K intervals and 10 columns; its first intervals are chr1 coordinates. Galaxy reports a generic BED-type warning for this 10-column narrowPeak-like file, but the [GTN CUT&RUN tutorial](https://training.galaxyproject.org/topics/epigenetics/tutorials/cut_and_run/tutorial.html) uses these same supplied datasets, maps to hg38, and compares with the supplied GATA1 ChIP peak set. Galaxy metadata does not explicitly declare the BED assembly (`?`), so hg38 compatibility is supported by the tutorial provenance rather than a dataset dbkey.
- [ ] 2. **Process paired-end reads** {#plan-a-step-2} — organize FASTQs by replicate and run paired-end processing with hg38
  - Routing: galaxy
  - Tool: [IWC ChIP-seq Analysis: Paired-End Read Processing](https://usegalaxy.eu/published/workflow?id=da0d98660ab6ed88)
  - Verification: confirm the invocation completes; inspect filtered BAMs, peak outputs, mapping/QC outputs, and replicate identities.
- [ ] 3. **Remove PCR duplicates** {#plan-a-step-3} — remove duplicates separately from each replicate's filtered BAM
  - Routing: galaxy
  - Tool: Picard MarkDuplicates
  - Verification: confirm both jobs complete, inspect output BAM state/type and duplicate metrics, and verify both replicate BAMs are available for consensus calling.
- [ ] 4. **Call reproducible CUT&RUN peaks** {#plan-a-step-4} — run consensus peak calling on the two duplicate-removed BAMs, requiring both replicates
  - Routing: galaxy
  - Tool: [IWC Consensus Peak Calling for ATAC-seq and CUT and RUN Replicates](https://usegalaxy.eu/published/workflow?id=4eca196d75c8ecf7)
  - Verification: confirm the invocation completes; inspect the shared peak output for non-empty, plausible hg38 intervals and confirm the minimum replicate overlap was set to 2.
- [ ] 5. **Compare with published GATA1 ChIP-seq peaks** {#plan-a-step-5} — intersect shared CUT&RUN peaks with the published BED and summarize overlap
  - Routing: galaxy
  - Tool: bedtools Intersect intervals
  - Verification: confirm the intersect job completes; inspect the output and count overlapping peak pairs/bases, and verify the comparison used compatible hg38 coordinates.

### Approved parameters

#### Paired-end read processing workflow

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| PE FASTQ input | Required | `list:paired` collection with one pair per replicate | Paired-end reads for both replicates. |
| Percentage of bad quality bases per read | Workflow default (not exposed in template) | Workflow default | Maximum proportion of low-quality bases permitted per read. |
| Reference genome | Workflow default (not exposed in template) | `hg38` | Human assembly for read alignment. |
| Effective genome size | Workflow default (not exposed in template) | `2700000000` | Human effective genome size for MACS2. |
| Normalize profile | Workflow default (not exposed in template) | Workflow default | Whether coverage is normalized to signal per million fragments. |

#### Picard MarkDuplicates

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Input file | Required | Each replicate's filtered BAM | BAM to examine for duplicates. |
| Comments | Empty repeat | Empty | Optional output-header comments. |
| Remove duplicates | `false` | `true` | Remove duplicate reads rather than only mark them. |
| Assume sorted | `false` | `false` | Check sort order rather than assume sorted input. |
| Duplicate scoring strategy | `SUM_OF_BASE_QUALITIES` | `SUM_OF_BASE_QUALITIES` | Choose representative among duplicate reads. |
| Read name regex | Empty/default | Empty/default | Optional read-name parsing expression. |
| Optical duplicate pixel distance | `0` | `0` | Pixel distance for optical duplicate identification. |
| Barcode tag | Empty | Empty | Optional tag for molecular barcodes. |
| Validation stringency | `LENIENT` | `LENIENT` | Handling of input validation issues. |

#### CUT&RUN consensus peak workflow

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Duplicate-removed BAM collection | Required | List of the two replicate BAMs | Input replicates for consensus peak calling. |
| Minimum number of overlap | Workflow default (not exposed in template) | `2` | Requires support from both replicates. |
| Effective genome size | Workflow default (not exposed in template) | `2700000000` | Human effective genome size for MACS2. |
| Bin size | Workflow default (not exposed in template) | Workflow default | Resolution for the average normalized coverage. |

#### bedtools Intersect intervals

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Input A | Required | Shared consensus peaks | Reproducible CUT&RUN intervals. |
| Input mode | `iterate` | `iterate` | Compare against the supplied BED dataset. |
| Input B | Required | Published GATA1 ChIP-seq BED | Reference peak intervals. |
| Names | `false` (reduce mode only) | Not applicable | Optional labels in reduce mode. |
| Strand | Unstranded | Unstranded | Does not require strand agreement. |
| Overlap mode | `-wa` | `-wo` | Report both intervals and overlap length. |
| Split | `false` | `false` | Do not split BED12 intervals into blocks. |
| Fraction mode | `default` | `default` | Use the default overlap threshold. |
| Minimum overlap fraction | Inactive unless fraction mode is specified | Inactive | Optional minimum overlap fraction for A. |
| Reciprocal overlap | Inactive unless fraction mode is specified | Inactive | Optional reciprocal fraction requirement. |
| Minimum overlap fraction for B | Inactive unless fraction mode is specified | Inactive | Optional minimum overlap fraction for B. |
| Disjoint | `false` | `false` | Do not select disjoint intervals in fraction mode. |
| Invert | `false` | `false` | Keep overlaps rather than non-overlapping A intervals. |
| Once | `false` | `false` | Do not limit A intervals to the first overlap. |
| Count | `false` | `false` | Report interval pairs, not counts only. |
| BED output | `false` | `false` | Do not force BED-only output formatting. |
| Sorted input | `false` | `false` | Do not assume coordinate-sorted inputs. |
| Genome file mode | `loc` | `loc` | Use built-in genome selection. |
| Genome | `hg19` | `hg38` | Select hg38 as the reference build. |
| Header | `false` | `false` | Do not treat input headers specially. |

### Execution notes

The imported IWC workflow templates flagged legacy runtime-valued steps as potentially incompatible with API invocation. This is a caution, not a confirmed failure; inspect each invocation and stop dependent steps if a workflow fails.

### Step 1 submission record

Five server-side URL uploads were submitted to the target history using `fastqsanger` for the four FASTQs and `bed` for the published peak set. A subsequent history and dataset inspection verified all five outputs are `ok`; upload jobs also reached `ok`.

| Input | Galaxy dataset | Upload job | Verified state |
| --- | --- | --- | --- |
| Replicate 1 R1 | [Rep1_R1.fastq](https://usegalaxy.eu/datasets/40160950115d555e74a3073df934c525) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676543297345079e6235/view) | ok / ok |
| Replicate 1 R2 | [Rep1_R2.fastq](https://usegalaxy.eu/datasets/40160950115d555e58680f7be1876aec) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765366f4fb1a0f166fe/view) | ok / ok |
| Replicate 2 R1 | [Rep2_R1.fastq](https://usegalaxy.eu/datasets/40160950115d555ec4e4e70e007c0a2a) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676538b1a5472a8b8644/view) | ok / ok |
| Replicate 2 R2 | [Rep2_R2.fastq](https://usegalaxy.eu/datasets/40160950115d555ecf59428a9e8de1c3) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d8676547fcde13cf019069/view) | ok / ok |
| Published ChIP-seq BED | [chip_seq_peaks.bed](https://usegalaxy.eu/datasets/40160950115d555ecce3958b10473f33) | [upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765ad27ffbcc23bbf2d/view) | ok / ok |

The [Zenodo record](https://zenodo.org/records/6823059) describes these as Galaxy CUT&RUN training datasets: the CUT&RUN data is from Zhu et al. 2019 and the GATA1 ChIP-seq data is from Canver et al. 2017. The landing page does not identify the BED coordinate assembly, so that remains to be checked from the uploaded BED content/metadata before comparison.

A later automatic follow-up rechecked the completed uploads: all five datasets remain `ok` with expected datatypes and readable previews. Replicate FASTQ pairs have matching SRR accessions; the BED remains a 10-column narrowPeak-like interval file with Galaxy's generic BED-type warning and no declared assembly. Next: await approval of proposal `prop-et7c5s` to build the Rep1 paired collection; no collection or analysis workflow has been run yet.

```orbit-job
job_id: 4838ba20a6d8676538b1a5472a8b8644
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Fetch Rep2_R1.fastq
tool_id: upload1
submitted_at: 2026-11-30T17:38:19.236Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:42:14.336Z
attempt_id: 01M8PRJFZ4YPDZM22BZ42AC3E6
history_id: 11ac94870d0bb33affc78a7d65877d85
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676538b1a5472a8b8644","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ec4e4e70e007c0a2a","ext":"fastqsanger"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676547fcde13cf019069
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Fetch Rep2_R2.fastq
tool_id: upload1
submitted_at: 2026-11-30T17:38:19.607Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:42:14.596Z
attempt_id: 01M8PRJGAQGR1KYXTTC1TNK71W
history_id: 11ac94870d0bb33affc78a7d65877d85
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676547fcde13cf019069","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ecf59428a9e8de1c3","ext":"fastqsanger"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765ad27ffbcc23bbf2d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Fetch chip_seq_peaks.bed
tool_id: upload1
submitted_at: 2026-11-30T17:38:19.847Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:42:08.283Z
attempt_id: 01M8PRJGJ7TP4TD7J2YC16202H
history_id: 11ac94870d0bb33affc78a7d65877d85
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765ad27ffbcc23bbf2d","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555ecce3958b10473f33","ext":"bed"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765366f4fb1a0f166fe
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Fetch Rep1_R2.fastq
tool_id: upload1
submitted_at: 2026-11-30T17:38:18.990Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:42:08.593Z
attempt_id: 01M8PRJFQEAGVNKR92E7WEC0DV
history_id: 11ac94870d0bb33affc78a7d65877d85
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765366f4fb1a0f166fe","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e58680f7be1876aec","ext":"fastqsanger"}]}]
```

```orbit-job
job_id: 4838ba20a6d8676543297345079e6235
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Fetch Rep1_R1.fastq
tool_id: upload1
submitted_at: 2026-11-30T17:38:18.142Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:42:22.785Z
attempt_id: 01M8PRJEWX4RABCQP8BKVF3VRC
history_id: 11ac94870d0bb33affc78a7d65877d85
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676543297345079e6235","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555e74a3073df934c525","ext":"fastqsanger"}]}]
```

```orbit-proposal
proposal_id: prop-et7c5s
step_anchor: plan-a-step-2
label: Pair Replicate 1 FASTQs
target: {"kind":"tool","tool_id":"__ZIP_COLLECTION__","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33affc78a7d65877d85
inputs: [{"slot":"input_forward","src":"hda","id":"40160950115d555e74a3073df934c525"},{"slot":"input_reverse","src":"hda","id":"40160950115d555e58680f7be1876aec"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 17cb823ba86126b47937f158adb566ce29ed26e144b51df867a658a854e6d61b
created_at: 2026-11-30T17:47:20.483Z
spec_revision: b3d63bca0bdb558a6da5c881188429430eedb26850a716ef992d515a13b5fe9d
```

```orbit-session
id: 01a22d83-0bde-7407-8a8b-3ef790c04698
started_at: 2026-11-30T17:32:13.495Z
ended_at: 2026-11-30T17:50:04.555Z
notebook: notebook.md
orphaned_active_steps: 0
```
