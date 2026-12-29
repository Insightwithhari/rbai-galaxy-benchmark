```orbit-job
job_id: 4838ba20a6d867655d16dd866b2b42ed
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: Upload p53.fasta
tool_id: __DATA_FETCH__
submitted_at: 2026-11-30T22:58:42.014Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
attempt_id: 01M8QAX46XWEZHTK66VP1H85TB
history_id: 11ac94870d0bb33a3beec037ffa05473
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867655d16dd866b2b42ed","tool_id":"__DATA_FETCH__","state":"ok","outputs":[{"id":"40160950115d555e0fa02730dc10209b","ext":"fasta"}]}]
```

## p53 protein alignment and phylogeny {#p53-analysis}

- Created Galaxy history [rbai-bench phylo 1796079459762](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a3beec037ffa05473).
- Uploaded [p53.fasta](https://usegalaxy.eu/datasets/40160950115d555e0fa02730dc10209b); verified `ok`, FASTA datatype, 3 sequences, 573 bytes, with all three expected sequence identifiers in the preview.
- [x] Align the three protein sequences with MAFFT. Verification: job [4838ba20a6d86765c386416db969ef86](https://usegalaxy.eu/jobs/4838ba20a6d86765c386416db969ef86/view) reached `ok` (exit code 0). Output [MAFFT alignment](https://usegalaxy.eu/datasets/40160950115d555e4ec2b8681b0caad4) is `ok`, FASTA, 606 bytes, 3 sequences and 15 data lines; the complete preview contains p53_human, p53_mouse, and p53_zfish, with all three aligned to 187 columns including gaps.
- [x] Build a phylogenetic tree from the alignment with FASTTREE. Verification: job [4838ba20a6d8676562b0fe87f8eaa3e0](https://usegalaxy.eu/jobs/4838ba20a6d8676562b0fe87f8eaa3e0/view) is `ok` (exit code 0). Output [tree.nhx](https://usegalaxy.eu/datasets/40160950115d555ef3a14e211bb02513) is `ok`, NHX/Newick datatype, 69 bytes and one line; preview parses as `(p53_human:0.198123572,p53_mouse:0.136022808,p53_zfish:0.592779656);`, containing all three expected taxa. Job log confirms amino-acid WAG mode.

```orbit-proposal
proposal_id: prop-t0n87j
step_anchor: p53-analysis
label: MAFFT protein alignment
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.487+galaxy0","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a3beec037ffa05473
inputs: [{"slot":"inputSequences","src":"hda","id":"40160950115d555e0fa02730dc10209b"}]
overrides: [{"param":"datatype","value":"--amino","rationale":"The input records are p53 protein amino-acid sequences."},{"param":"cond_flavour|flavourType","value":"mafft --auto","rationale":"Let MAFFT choose an appropriate alignment strategy for this small protein set."}]
predicate: {"kind":"exists_with_ext","ext":"fasta","min_count":1}
assertions: []
template_digest: 67a1471cf00d91e5bf94d88714672364f878b27a436b57c35284534d7e3b873b
created_at: 2026-11-30T23:05:56.737Z
spec_revision: 863e60a052f691b287c00a23a31f51af1756c28666859ba809de5eb873d4c70a
```

```orbit-job
job_id: 4838ba20a6d86765c386416db969ef86
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: p53-analysis
label: MAFFT protein alignment
tool_id: toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.487+galaxy0
submitted_at: 2026-11-30T23:06:21.797Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:17:46.459Z
attempt_id: 01M8QBB574Z2GBRSTE4QC0EYZ4
history_id: 11ac94870d0bb33a3beec037ffa05473
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765c386416db969ef86","tool_id":"toolshed.g2.bx.psu.edu/repos/rnateam/mafft/rbc_mafft/7.487+galaxy0","tool_version":"7.487+galaxy0","state":"ok","outputs":[{"id":"40160950115d555e4ec2b8681b0caad4","ext":"fasta"}]}]
```

```orbit-proposal
proposal_id: prop-d4k2cn
step_anchor: p53-analysis
label: FASTTREE protein phylogeny
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/fasttree/fasttree/2.1.10+galaxy1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a3beec037ffa05473
inputs: [{"slot":"input_selector|input","src":"hda","id":"40160950115d555e4ec2b8681b0caad4"}]
overrides: [{"param":"model_selector|format","value":"","rationale":"Select amino-acid mode because the verified MAFFT alignment contains protein sequences."},{"param":"model_selector|model","value":"-wag","rationale":"Use the WAG amino-acid substitution model for protein tree reconstruction."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: 62f0156aed1210b0e32b6ba628fe1a494a2bfab5854b502200092917535a3ed5
created_at: 2026-11-30T23:19:22.045Z
spec_revision: bbac4fcc24b57971b4e6ece5ef8e9f076e32fdc2214bbb5b3ffd2752afb21694
```

```orbit-job
job_id: 4838ba20a6d8676562b0fe87f8eaa3e0
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: p53-analysis
label: FASTTREE protein phylogeny
tool_id: toolshed.g2.bx.psu.edu/repos/iuc/fasttree/fasttree/2.1.10+galaxy1
submitted_at: 2026-11-30T23:20:01.267Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T23:40:22.382Z
attempt_id: 01M8QC45FJ0Y9YM7RSA1Y3GV9Z
history_id: 11ac94870d0bb33a3beec037ffa05473
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d8676562b0fe87f8eaa3e0","tool_id":"toolshed.g2.bx.psu.edu/repos/iuc/fasttree/fasttree/2.1.10+galaxy1","tool_version":"2.1.10+galaxy1","state":"ok","outputs":[{"id":"40160950115d555ef3a14e211bb02513","ext":"nhx"}]}]
```

```orbit-session
id: 01a22ead-d010-7158-8882-7cb5b802db68
started_at: 2026-11-30T22:58:05.153Z
ended_at: 2026-11-30T23:42:40.377Z
notebook: notebook.md
orphaned_active_steps: 0
```
