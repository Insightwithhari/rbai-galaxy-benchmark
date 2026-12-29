# Project notebook

## Plan A: Prepare and Minimize Lysozyme 1AKI [remote]

Target history: [rbai-bench md 1796050881421](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33a866d4796ed1077fa). The approved workflow is to retrieve PDB 1AKI, remove HETATM records, then use GROMACS with OPLS/AA and SPC/E, create a cubic box with 1.0 nm padding, solvate using SPC water, neutralize without added salt, and minimize using steepest descent for 50,000 steps with EM tolerance 1000.

### Steps

- [x] 1. **Fetch PDB 1AKI** {#plan-a-step-1} — retrieve the structure from the Protein Data Bank
  - Routing: galaxy
  - Tool: [Get PDB file](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fbgruening%2Fget_pdb%2Fget_pdb%2F0.1.1)
  - Verification: [job](https://usegalaxy.eu/jobs/4838ba20a6d867658f577bf17e2f906f) completed `ok`; [output PDB](https://usegalaxy.eu/datasets/40160950115d555e8752c67467f60604) is state `ok`, datatype `pdb`, 116,397 bytes. Preview/header identifies PDB 1AKI as hen egg-white lysozyme, chain A; metadata reports 1,001 atoms and 78 HET-atoms.
- [x] 2. **Remove HETATM records** {#plan-a-step-2} — retain all lines except those beginning with `HETATM`
  - Routing: galaxy
  - Tool: [Select](https://usegalaxy.eu/?tool_id=Grep1)
  - Verification: [job](https://usegalaxy.eu/jobs/4838ba20a6d86765ea4539328622bc56/view) completed `ok`; [filtered PDB](https://usegalaxy.eu/datasets/40160950115d555eaa50291d9e9c7bec) is state `ok`, datatype `pdb`, 110,079 bytes. Preview retains the 1AKI header; Galaxy PDB metadata reports chain A, 1,001 atoms, and 0 HET-atoms, confirming the HETATM records were removed.
- [ ] 3. **Run GROMACS initial setup** {#plan-a-step-3} — use OPLS/AA and SPC/E
  - Routing: galaxy
  - Tool: [GROMACS initial setup](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fchemteam%2Fgmx_setup%2Fgmx_setup%2F2021.3%2Bgalaxy0)
  - Verification: confirm successful outputs include the prepared structure and topology
- [ ] 4. **Configure the structure box** {#plan-a-step-4} — cubic box with 1.0 nm padding
  - Routing: galaxy
  - Tool: [GROMACS structure configuration](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fchemteam%2Fgmx_editconf%2Fgmx_editconf%2F2021.3%2Bgalaxy0)
  - Verification: confirm the output structure and log indicate a cubic box configured with the requested padding
- [ ] 5. **Solvate and neutralize** {#plan-a-step-5} — use SPC water, neutralizing ions, and no added salt
  - Routing: galaxy
  - Tool: [GROMACS solvation and adding ions](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fchemteam%2Fgmx_solvate%2Fgmx_solvate%2F2021.3%2Bgalaxy0)
  - Verification: confirm successful solvated structure/topology outputs and log evidence of neutralization with zero added salt
- [ ] 6. **Minimize energy** {#plan-a-step-6} — steepest descent, 50,000 steps, EM tolerance 1000
  - Routing: galaxy
  - Tool: [GROMACS energy minimization](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fchemteam%2Fgmx_em%2Fgmx_em%2F2021.3%2Bgalaxy1)
  - Verification: confirm the minimization job succeeds and inspect its output structure and log for the requested settings and minimization result

### Parameters (approved)

| Step / Tool | Parameter | Default | Approved value | Description |
| --- | --- | --- | --- | --- |
| 1 Get PDB | `pdb_id` | None (required) | `1AKI` | PDB accession to retrieve |
| 2 Select | `input` | None (required) | Step 1 PDB output | Text/PDB dataset to filter |
| 2 Select | `invert` | Matching | NOT Matching (`-v`) | Keep lines that do not match the pattern |
| 2 Select | `pattern` | `^chr([0-9A-Za-z])+` | `^HETATM` | Regular expression matching HETATM records |
| 2 Select | `keep_header` | false | false | Do not preserve the first line separately |
| 3 GROMACS initial setup | `pdb_input` | None (required) | Step 2 filtered PDB | Input PDB structure |
| 3 GROMACS initial setup | `water` | TIP3P | SPC/E (`spce`) | Water model used for setup |
| 3 GROMACS initial setup | `ff` | OPLS/AA | OPLS/AA (`oplsaa`) | Molecular force field |
| 3 GROMACS initial setup | `ignore_h` | false | false | Whether to ignore input hydrogens |
| 3 GROMACS initial setup | `capture_log` | false | false | Generate detailed log |
| 4 GROMACS structure configuration | `input_file` | None (required) | Step 3 GRO output | Input structure |
| 4 GROMACS structure configuration | `output_format` | GRO | GRO | Output structure format |
| 4 GROMACS structure configuration | `box\|config` | No | Yes (`true`) | Configure a simulation box |
| 4 GROMACS structure configuration | `box\|dim` | 0.0 nm | 1.0 nm | Protein-to-box padding |
| 4 GROMACS structure configuration | `box\|type` | cubic | cubic | Box geometry |
| 4 GROMACS structure configuration | `capture_log` | false | false | Generate detailed log |
| 5 GROMACS solvation | `gro_input` | None (required) | Step 4 GRO output | Structure to solvate |
| 5 GROMACS solvation | `top_input` | None (required) | Step 3 TOP output | System topology |
| 5 GROMACS solvation | `water_model` | SPC (`spc216`) | SPC (`spc216`) | SPC solvent coordinates; tool supports this generic SPC model for SPC/E |
| 5 GROMACS solvation | `neutralise` | `-neutral` | `-neutral` | Add ions to neutralize system charge |
| 5 GROMACS solvation | `conc` | 0.0 mol/L | 0.0 mol/L | Added salt concentration; zero means no added salt |
| 5 GROMACS solvation | `seed` | 1 | 1 | Random seed for replacing solvent with ions |
| 5 GROMACS solvation | `capture_log` | false | false | Generate detailed log |
| 6 GROMACS energy minimization | `gro_input` | None (required) | Step 5 GRO output | Structure to minimize |
| 6 GROMACS energy minimization | `top_input` | None (required) | Step 5 TOP output | System topology |
| 6 GROMACS energy minimization | `mdp\|mdpfile` | Custom MDP | Default settings (partially customizable) | Select built-in parameters rather than uploading an MDP file |
| 6 GROMACS energy minimization | `mdp\|mdp_input` | None (required on custom branch) | Not applicable | MDP file; unused with the default-settings branch |
| 6 GROMACS energy minimization | `mdp\|integrator` | steep | steep | Minimization algorithm |
| 6 GROMACS energy minimization | `mdp\|cutoffscheme` | Verlet | Verlet | Neighbor-searching scheme |
| 6 GROMACS energy minimization | `mdp\|coulombtype` | PME | PME | Electrostatics method |
| 6 GROMACS energy minimization | `mdp\|rcoulomb` | 1.0 nm | 1.0 nm | Coulomb cutoff |
| 6 GROMACS energy minimization | `mdp\|rlist` | 1.0 nm | 1.0 nm | Neighbor-list cutoff; ignored with Verlet |
| 6 GROMACS energy minimization | `mdp\|rvdw` | 1.0 nm | 1.0 nm | Short-range van der Waals cutoff |
| 6 GROMACS energy minimization | `mdp\|md_steps` | 0 | 50000 | Number of minimization steps |
| 6 GROMACS energy minimization | `mdp\|emtol` | 0.0 | 1000 | Convergence tolerance for maximum force |
| 6 GROMACS energy minimization | `mdp\|emstep` | 0.01 nm | 0.01 nm | Initial/max step size |
| 6 GROMACS energy minimization | `mdp\|seed` | 1 | 1 | Random seed |
| 6 GROMACS energy minimization | `mxw` | 0 | 0 | Maximum warnings to allow |
| 6 GROMACS energy minimization | `capture_log` | false | false | Generate detailed log |

### Execution log

- 2026-11-30: Step 1 submitted after approval of proposal `prop-8ztq5n`; the [Get PDB job](https://usegalaxy.eu/jobs/4838ba20a6d867658f577bf17e2f906f) completed `ok`. Verification confirmed the [output PDB](https://usegalaxy.eu/datasets/40160950115d555e8752c67467f60604) is nonempty (116,397 bytes), `pdb`, state `ok`, and its header/preview identifies 1AKI hen egg-white lysozyme, chain A; Galaxy metadata reports 1,001 atoms and 78 HET-atoms. Step 1 verified.
- 2026-11-30: Step 2 submitted after approval of proposal `prop-t93rcf`, filtering [input PDB](https://usegalaxy.eu/datasets/40160950115d555e8752c67467f60604) with `Grep1` (`-v`, `^HETATM`, `keep_header=false`). The [Select job](https://usegalaxy.eu/jobs/4838ba20a6d86765ea4539328622bc56/view) completed `ok`; verification confirmed the [filtered PDB output](https://usegalaxy.eu/datasets/40160950115d555eaa50291d9e9c7bec) is `pdb`, state `ok`, nonempty (110,079 bytes), still identified as 1AKI, and metadata reports 1,001 atoms and zero HET-atoms. Step 2 verified.

```orbit-proposal
proposal_id: prop-8ztq5n
step_anchor: plan-a-step-1
label: Fetch PDB 1AKI
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/bgruening/get_pdb/get_pdb/0.1.1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a866d4796ed1077fa
inputs: []
overrides: [{"param":"pdb_id","value":"1AKI","rationale":"Retrieve the specifically requested lysozyme structure from the Protein Data Bank."}]
predicate: {"kind":"exists_with_ext","ext":"pdb","min_count":1}
assertions: []
template_digest: 5087681f6eb6dfbe97cd97b569b5190a59a18f0d4d05aad4c85845a18d8577ea
created_at: 2026-11-30T15:12:43.319Z
spec_revision: b8e93c5178cac77c371e7280f60820c5808e008b73449c045db504244f4225d3
```

```orbit-job
job_id: 4838ba20a6d867658f577bf17e2f906f
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-1
label: Fetch PDB 1AKI
tool_id: toolshed.g2.bx.psu.edu/repos/bgruening/get_pdb/get_pdb/0.1.1
submitted_at: 2026-11-30T15:13:15.641Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:15:05.889Z
attempt_id: 01M8PG8WBS48GCQPWP3XGKSQ08
history_id: 11ac94870d0bb33a866d4796ed1077fa
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867658f577bf17e2f906f","tool_id":"toolshed.g2.bx.psu.edu/repos/bgruening/get_pdb/get_pdb/0.1.1","tool_version":"0.1.1","state":"ok","outputs":[{"id":"40160950115d555e8752c67467f60604","ext":"pdb"}]}]
```

```orbit-proposal
proposal_id: prop-t93rcf
step_anchor: plan-a-step-2
label: Remove HETATM records
target: {"kind":"tool","tool_id":"Grep1","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a866d4796ed1077fa
inputs: [{"slot":"input","src":"hda","id":"40160950115d555e8752c67467f60604"}]
overrides: [{"param":"invert","value":"-v","rationale":"Select only lines that do not match the HETATM record prefix."},{"param":"pattern","value":"^HETATM","rationale":"Match PDB heterogen records by their fixed record-name prefix so they are removed."},{"param":"keep_header","value":false,"rationale":"Do not retain the first line irrespective of the filter; the requested filter should apply consistently to all lines."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: 941d489f646647300d48e55dc8d455488b77cfb21c7af447a7368d25179f214a
created_at: 2026-11-30T15:17:07.121Z
spec_revision: c4830c1cf7d500bc8f965551cc25d6089576c69069d9b113e8b6653d5feb31a1
```

```orbit-job
job_id: 4838ba20a6d86765ea4539328622bc56
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: plan-a-step-2
label: Remove HETATM records
tool_id: Grep1
submitted_at: 2026-11-30T15:17:46.945Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:19:00.446Z
attempt_id: 01M8PGH5A1ZFBW1FB5D0Y1G7PP
history_id: 11ac94870d0bb33a866d4796ed1077fa
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765ea4539328622bc56","tool_id":"Grep1","tool_version":"1.0.4","state":"ok","outputs":[{"id":"40160950115d555eaa50291d9e9c7bec","ext":"pdb"}]}]
```

```orbit-proposal
proposal_id: prop-sd9y13
step_anchor: plan-a-step-3
label: GROMACS initial setup (OPLS/AA, SPC/E)
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/chemteam/gmx_setup/gmx_setup/2021.3+galaxy0","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33a866d4796ed1077fa
inputs: [{"slot":"pdb_input","src":"hda","id":"40160950115d555eaa50291d9e9c7bec"}]
overrides: [{"param":"water","value":"spce","rationale":"Use the user-requested SPC/E model during initial system setup."},{"param":"ff","value":"oplsaa","rationale":"Use the user-requested OPLS/AA force field."},{"param":"ignore_h","value":false,"rationale":"Keep any hydrogen atoms present in the input structure; do not request that GROMACS ignore them."},{"param":"capture_log","value":false,"rationale":"Retain the tool's approved default and avoid an extra detailed log output."}]
predicate: {"kind":"manual"}
assertions: []
template_digest: d9e5b24166eb230e7b05af46912c954b3f9315c3c541dc3e5d4e158871b2191f
created_at: 2026-11-30T15:20:56.325Z
spec_revision: 4b202011428f5dff0b92aee067d24f4a5535d1e482013c9ebac4d99632b61363
```

```orbit-session
id: 01a22cfb-7e5d-77e4-b24a-dd5e2e843e5a
started_at: 2026-11-30T15:04:43.414Z
ended_at: 2026-11-30T15:21:26.160Z
notebook: notebook.md
orphaned_active_steps: 0
```
