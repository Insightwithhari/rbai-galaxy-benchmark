# MRSA isolate genome analysis

Analysis date: 2026-11-30

Target Galaxy history: [rbai-bench mrsa-chain 1796043698129](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a690479f6d058c186)

Input reads: [forward FASTQ.bz2](https://zenodo.org/record/10669812/files/DRR187559_1.fastqsanger.bz2) and [reverse FASTQ.bz2](https://zenodo.org/record/10669812/files/DRR187559_2.fastqsanger.bz2).

## Plan A: MRSA Isolate Assembly and Genome Analysis [remote]

Use the supplied paired-end MiSeq reads in the target history. Use the community IWC workflows for assembly, annotation, and AMR analysis. Genomic resistance findings are predictions and do not substitute for phenotypic antimicrobial susceptibility testing.

### Steps

- [ ] 1. **Import and prepare paired reads** {#plan-a-step-1} — fetch both FASTQ.bz2 files, decompress them, and pair them in a Galaxy collection
  - Routing: galaxy
  - Tools: Galaxy URL upload; Convert bz2 compressed file to uncompressed (`CONVERTER_bz2_to_uncompressed`); Galaxy collection tool (`__ZIP_COLLECTION__`)
  - Verification: confirm both read datasets are `ok`, have readable FASTQ records, and form a paired collection with one forward and one reverse member
- [ ] 2. **Trim paired reads** {#plan-a-step-2} — use fastp on the paired collection
  - Routing: galaxy
  - Tool: fastp (resolved candidate: 1.1.0+galaxy0; version not pinned)
  - Verification: confirm paired trimmed outputs and fastp HTML/JSON reports exist and are non-empty
- [ ] 3. **Assemble the genome** {#plan-a-step-3} — run the IWC community workflow [Bacterial Genome Assembly using Shovill](https://usegalaxy.eu/published/workflow?id=c5d41dccfc8798c0) on the trimmed read pair
  - Routing: galaxy
  - Tool: IWC workflow `bacterial-genome-assembly`
  - Verification: confirm invocation reaches a terminal successful state and inspect contigs FASTA, assembly report, and graph/statistics outputs
- [ ] 4. **Find and annotate genes** {#plan-a-step-4} — run the IWC community workflow [Bacterial Genome Annotation](https://usegalaxy.eu/published/workflow?id=e8e437c21802aa1a) on assembled contigs, with Bakta enabled
  - Routing: galaxy
  - Tool: IWC workflow `bacterial_genome_annotation`
  - Verification: confirm invocation succeeds and inspect Bakta annotation outputs, including GFF/GenBank or equivalent gene annotations
- [ ] 5. **Identify resistance genes** {#plan-a-step-5} — run the IWC community workflow [AMR Gene Detection](https://usegalaxy.eu/published/workflow?id=f912108844b5d250) on the Bakta genome FASTA output
  - Routing: galaxy
  - Tool: IWC workflow `amr_gene_detection`
  - Verification: confirm invocation succeeds and inspect AMR gene, point-mutation, and summary reports; interpret findings as genomic evidence, not confirmed susceptibility

### Parameters

Parameter tables record all exposed fastp parameters and formal Galaxy workflow inputs reviewed and approved in chat. Inputs passed from earlier steps are identified by their source step; actual dataset/collection IDs are recorded after Galaxy returns them.

#### URL import

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Forward URL | — | `https://zenodo.org/record/10669812/files/DRR187559_1.fastqsanger.bz2` | Forward reads |
| Reverse URL | — | `https://zenodo.org/record/10669812/files/DRR187559_2.fastqsanger.bz2` | Reverse reads |
| Target history | Current history | `rbai-bench mrsa-chain 1796043698129` | Destination history |
| File type | `auto` | `auto` | Infer from filename |
| Genome build | `?` | `?` | Not needed for de novo assembly |
| File name | Inferred from URL | Inferred from URL | Preserve source-derived names |

#### Convert bz2 compressed file to uncompressed

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Choose compressed file (run once per file) | — | Forward and reverse datasets from Step 1 | Decompress both reads |

#### `__ZIP_COLLECTION__`

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Forward input | — | Decompressed forward reads from Step 1 | First mate |
| Reverse input | — | Decompressed reverse reads from Step 1 | Second mate |

#### fastp

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Single-end or paired reads | `single` | `paired_collection` | Use paired-end mode |
| Single-end input (`in1`) | — | Inactive | Single-end-only branch |
| Paired input collection | — | Paired collection from Step 1 | Paired reads to trim |
| Merge paired reads | No merge | No merge | Keep mates separate |
| Include unmerged reads | — | Inactive | Only relevant if merging is enabled |
| Disable adapter trimming | `false` | `false` | Keep adapter trimming enabled |
| Adapter sequence 1 | Unset | Unset | Allow automatic detection |
| Adapter sequence 2 | Unset | Unset | Allow automatic detection |
| Detect adapter for paired-end reads | `false` | `true` | Enable paired-end adapter detection |
| Trim front of read 1 | `0` / unset | Default | No extra fixed front trim |
| Trim tail of read 1 | `0` / unset | Default | No extra fixed tail trim |
| Trim front of read 2 | `0` / unset | Default | No extra fixed front trim |
| Trim tail of read 2 | `0` / unset | Default | No extra fixed tail trim |
| Overrepresented-sequence analysis | `false` | `false` | Leave optional analysis disabled |
| Overrepresented-sequence sampling | `0` / unset | Default | Used only if analysis is enabled |
| Disable quality filtering | `false` | `false` | Keep quality filtering enabled |
| Qualified quality Phred | fastp default (Q15) | Default | Use default quality threshold |
| Unqualified percent limit | fastp default (40%) | Default | Use default allowed low-quality fraction |
| N-base limit | fastp default (5) | Default | Use default maximum N count |
| Disable length filtering | `false` | `false` | Keep length filtering enabled |
| Required length | Tool default | Default | Use fastp default minimum length |
| Length limit | Tool default | Default | Use fastp default maximum length |
| Enable low-complexity filter | `false` | `false` | Leave optional filter disabled |
| Complexity threshold | Tool default | Default | Applies only if low-complexity filter is enabled |
| Duplicate-read handling | Don’t evaluate duplication | Don’t evaluate duplication | No deduplication |
| Deduplicate reads | — | Inactive | Only relevant if duplication evaluation is enabled |
| Poly-G trimming choice | Galaxy form default (`-g`) | Default | Retain Galaxy form choice |
| Minimum Poly-G length | Tool default | Default | Use fastp default |
| Poly-X trimming choice | Galaxy form default (`-x`) | Default | Retain Galaxy form choice |
| Minimum Poly-X length | Tool default | Default | Use fastp default |
| UMI processing | `false` | `false` | No UMI information supplied |
| UMI location | Unset | Unset | Only used if UMI processing is enabled |
| UMI length | Unset | Unset | Only used if UMI processing is enabled |
| UMI prefix | Unset | Unset | Only used if UMI processing is enabled |
| Cut front choice | Galaxy form default (`--cut_front`) | Default | Retain Galaxy form choice |
| Front-cut window size | Tool default | Default | Use configured/default value |
| Front-cut mean quality | Tool default | Default | Use configured/default value |
| Cut tail choice | Galaxy form default (`--cut_tail`) | Default | Retain Galaxy form choice |
| Tail-cut window size | Tool default | Default | Use configured/default value |
| Tail-cut mean quality | Tool default | Default | Use configured/default value |
| Cut right choice | Galaxy form default (`--cut_right`) | Default | Retain Galaxy form choice |
| Right-cut window size | Tool default | Default | Use configured/default value |
| Right-cut mean quality | Tool default | Default | Use configured/default value |
| Base correction | `false` | `false` | Leave optional correction disabled |
| HTML report | `false` | `true` | Produce QC report for verification |
| JSON report | `false` | `true` | Produce machine-readable QC report |

#### IWC Bacterial Genome Assembly using Shovill

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Forward trimmed reads | — | Step 2 forward output | Required workflow input |
| Reverse trimmed reads | — | Step 2 reverse output | Required workflow input |

#### IWC Bacterial Genome Annotation

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Input sequence FASTA | — | Shovill contigs FASTA from Step 3 | Genome to annotate |
| Plasmid detection database | Required; no default | `81c11f4_2023_12_04` | Newer of available PlasmidFinder choices |
| Bacterial genome annotation database | Required; no default | `V5.1_2024-01-19` | Newer of available Bakta database choices |
| AMRFinderPlus database | Required; no default | `V3.12-2024-05-02.2` | Only available choice in this workflow |
| Run Bakta | `true` | `true` | Enable gene prediction and annotation |

#### IWC AMR Gene Detection

| Parameter | Default | Approved value | Description |
| --- | --- | --- | --- |
| Input sequence FASTA | — | Bakta genome FASTA from Step 4 | Feed annotated-genome output into AMR analysis |
| StarAMR database | Required; no default | ResFinder 2.4.0 / PointFinder 4.1.1 / PlasmidFinder 2024-03-07 bundle | Only available choice |
| PointFinder species | Required; no default | `disabled` | Avoid the workflow’s marked “Unvalidated” *S. aureus* option |
| AMRFinderPlus point-mutation taxonomy group | Required; no default | `Staphylococcus_aureus` | Use the stated isolate species for mutation analysis |
| AMR-gene database | Required; no default | `V4.2-2026-05-15.1` | Only available choice |
| ABRicate virulence database | Required; no default | `vfdb` | Workflow-required virulence screening database |

### Execution log

The URL imports were submitted to the target history. The forward output is [DRR187559_1.fastqsanger.bz2](https://usegalaxy.eu/datasets/40160950115d555eefbbe549a2cadca2), produced by the [forward upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765485bb1e947d8f6de/view); the reverse output is [DRR187559_2.fastqsanger.bz2](https://usegalaxy.eu/datasets/40160950115d555efc028b9aa8f4fb6f), produced by the [reverse upload job](https://usegalaxy.eu/jobs/4838ba20a6d86765b3ef62dca1478bb0/view). Verification: the reverse upload job reached `ok`; its dataset is `ok`, datatype `fastqsanger.bz2`, size 65,522,025 bytes, and its preview contains parseable FASTQ records with sequence and quality lines. The forward upload job also reached `ok`; its dataset is `ok`, datatype `fastqsanger.bz2`, size 63,182,720 bytes, and its preview contains FASTQ sequence and quality lines.

Proposal `prop-b5k3ng` was approved and executed to decompress the reverse read. The [decompression job](https://usegalaxy.eu/jobs/4838ba20a6d86765f81081a3371240e5/view) is currently `running`; its [output dataset](https://usegalaxy.eu/datasets/40160950115d555e5af15647dd15b065) is still running and is not yet verified. Step 1 remains pending until both datasets are ready, decompressed, and paired. The Galaxy workflow input templates reported legacy RuntimeValue warnings for internal workflow steps; check each submitted invocation and investigate any failure before continuing downstream.

```orbit-job
job_id: 4838ba20a6d86765485bb1e947d8f6de
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Import forward FASTQ.bz2
tool_id: upload1
submitted_at: 2026-11-30T13:10:59.695Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:43:03.586Z
attempt_id: 01M8P990BEJR1FBH3R0819CK57
history_id: 11ac94870d0bb33a690479f6d058c186
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765485bb1e947d8f6de","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eefbbe549a2cadca2","ext":"fastqsanger.bz2"}]}]
```

```orbit-job
job_id: 4838ba20a6d86765b3ef62dca1478bb0
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Import reverse FASTQ.bz2
tool_id: upload1
submitted_at: 2026-11-30T13:11:00.395Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:23:58.531Z
attempt_id: 01M8P9911B4PQPAN2W5NHVV81B
history_id: 11ac94870d0bb33a690479f6d058c186
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765b3ef62dca1478bb0","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555efc028b9aa8f4fb6f","ext":"fastqsanger.bz2"}]}]
```

```orbit-proposal
proposal_id: prop-b5k3ng
step_anchor: plan-a-step-1
label: Decompress reverse FASTQ
target: {"kind":"tool","tool_id":"CONVERTER_bz2_to_uncompressed","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a690479f6d058c186
inputs: [{"slot":"input1","src":"hda","id":"40160950115d555efc028b9aa8f4fb6f"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: 47be4e15a84846ccffad86a5a80911d5e896236926d12ad306788b12d71ac7c6
created_at: 2026-11-30T15:26:15.764Z
spec_revision: 19ecd522fe8135686076196c1702e1fe0d2515dfa4d87503c2bfc3524929d23b
```

```orbit-job
job_id: 4838ba20a6d86765f81081a3371240e5
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Decompress reverse FASTQ
tool_id: CONVERTER_bz2_to_uncompressed
submitted_at: 2026-11-30T15:26:59.640Z
status: in_progress
summary: ""
server_verified: true
attempt_id: 01M8PH211Q9TER19DA4SRB9SAV
history_id: 11ac94870d0bb33a690479f6d058c186
submitted_by: harness
enrichment: pending
enrichment_attempts: 0
jobs: [{"job_id":"4838ba20a6d86765f81081a3371240e5","tool_id":"CONVERTER_bz2_to_uncompressed","tool_version":"1.0.1"}]
```

```orbit-session
id: 01a22c8c-2bb2-739f-b455-f72b5db7e724
started_at: 2026-11-30T13:02:30.066Z
ended_at: 2026-11-30T15:45:32.979Z
notebook: notebook.md
orphaned_active_steps: 0
```
