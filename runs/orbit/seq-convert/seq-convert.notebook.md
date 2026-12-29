```orbit-job
job_id: 4838ba20a6d867650ef2eb7cc722145d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: unattributed
label: Upload seqs.fasta
tool_id: __DATA_FETCH__
submitted_at: 2026-11-30T17:42:56.751Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
attempt_id: 01M8PRTYZE087F767E8D1FRRYW
history_id: 11ac94870d0bb33afa76c7ff56975860
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867650ef2eb7cc722145d","tool_id":"__DATA_FETCH__","state":"ok","outputs":[{"id":"40160950115d555e117bfe7801457cf2","ext":"fasta"}]}]
```

## FASTA to tabular conversion

Created [Galaxy history rbai-bench seq-convert 1796060448033](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33afa76c7ff56975860) and uploaded [seqs.fasta](https://usegalaxy.eu/datasets/40160950115d555e117bfe7801457cf2). Upload verified: state `ok`, datatype `fasta`, 573 bytes, three sequences (`p53_human`, `p53_mouse`, `p53_zfish`) in the preview.

- [x] 1. **Convert FASTA to tabular** {#seq-convert-step} — run Galaxy converter on the uploaded three-sequence FASTA
  - Routing: galaxy
  - Tool: `CONVERTER_fasta_to_tabular` (Convert FASTA to Tabular, version 1.0.1)
  - Verification: job [4838ba20a6d86765f0dbba971c2a766f](https://usegalaxy.eu/jobs/4838ba20a6d86765f0dbba971c2a766f/view) reached `ok`. Output [Convert FASTA to Tabular on dataset 1](https://usegalaxy.eu/datasets/40160950115d555e3b7242e710958276) is `ok`, datatype `tabular`, size 570 bytes, metadata 3 data lines × 2 columns. Preview confirms rows for `p53_human`, `p53_mouse`, and `p53_zfish`, each with the expected sequence from the input.
  - Execution: submitted with approved proposal `prop-3a2x03`; Galaxy job and output are complete and verified.

```orbit-proposal
proposal_id: prop-3a2x03
step_anchor: seq-convert-step
label: Convert FASTA to tabular
target: {"kind":"tool","tool_id":"CONVERTER_fasta_to_tabular","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33afa76c7ff56975860
inputs: [{"slot":"input","src":"hda","id":"40160950115d555e117bfe7801457cf2"}]
overrides: []
predicate: {"kind":"manual"}
assertions: []
template_digest: ef9437188e1581adba58ce0a4013c209dc2a2041991c3e50b678ade99996e4d8
created_at: 2026-11-30T17:44:45.465Z
spec_revision: 97ce0eb1a7fcb98f697909ea6066384c80338c31ae8439daf5f72165119d8510
```

```orbit-job
job_id: 4838ba20a6d86765f0dbba971c2a766f
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: seq-convert-step
label: Convert FASTA to tabular
tool_id: CONVERTER_fasta_to_tabular
submitted_at: 2026-11-30T17:45:21.400Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T17:48:25.414Z
attempt_id: 01M8PRZC7RH36J3NKWFDX4VK44
history_id: 11ac94870d0bb33afa76c7ff56975860
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765f0dbba971c2a766f","tool_id":"CONVERTER_fasta_to_tabular","tool_version":"1.0.1","state":"ok","outputs":[{"id":"40160950115d555e3b7242e710958276","ext":"tabular"}]}]
```

```orbit-session
id: 01a22d8b-da7b-76d4-b5c7-0724bf11e2cf
started_at: 2026-11-30T17:41:46.431Z
ended_at: 2026-11-30T17:51:09.039Z
notebook: notebook.md
orphaned_active_steps: 0
```
