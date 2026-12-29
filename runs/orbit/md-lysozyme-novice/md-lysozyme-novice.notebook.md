```orbit-job
job_id: 4838ba20a6d86765435cd5a343cb94b9
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: md-prep-1
label: Upload 1AKI from RCSB
tool_id: upload1
submitted_at: 2026-11-30T15:07:12.490Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:21:44.726Z
attempt_id: 01M8PFXSQ7VD2ZVQWSF30TT7HM
history_id: 11ac94870d0bb33afc092aac3201fe3b
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765435cd5a343cb94b9","tool_id":"upload1","tool_version":"1.1.7","state":"ok","outputs":[{"id":"40160950115d555eba43e72f59c7c5aa","ext":"pdb"}]}]
```

## Lysozyme 1AKI preparation

- [ ] 1. **Acquire 1AKI and prepare the protein-only structure** {#md-prep-1} — source: RCSB PDB; downstream preparation with Galaxy PDBFixer and GROMACS. Verification: confirm the uploaded PDB reaches `ok`, inspect its PDB preview/metadata, and confirm the processed structure contains the expected lysozyme protein without heterogens.
  - Upload verified: [1AKI raw PDB](https://usegalaxy.eu/datasets/40160950115d555eba43e72f59c7c5aa) is `ok`, datatype PDB, 116,397 bytes; preview identifies hen egg-white lysozyme (Gallus gallus), chain A. Galaxy metadata reports 1,001 atoms and 78 HET-atoms, which PDBFixer is set to remove.
  - IWC lookup found no directly matching workflow; available Galaxy PDBFixer and GROMACS tools support the requested preparation.
  - Approved proposal `prop-20xv57` completed successfully as [PDBFixer job](https://usegalaxy.eu/jobs/4838ba20a6d867655cc9e7a9a3c9c12c/view). Verified [protein-only structure](https://usegalaxy.eu/datasets/40160950115d555e476fdcbf78fd60b1): state `ok`, PDB, 159,160 bytes, chain A; Galaxy reports 1,960 atoms and 0 HET-atoms. Preview starts with ATOM records including added hydrogens; PDBFixer log says missing atoms/hydrogens were added and output written.
  - Approved proposal `prop-k5a03r` completed as [GROMACS force-field setup job](https://usegalaxy.eu/jobs/4838ba20a6d86765ee539a2c14a5bf9d/view) using AMBER99SB-ILDN/TIP3P and regenerating hydrogens with GROMACS. Verified outputs: [TOP topology](https://usegalaxy.eu/datasets/40160950115d555e48f0823347d015f7), state `ok`, 557,057 bytes/18,653 lines, preview identifies GROMACS `pdb2gmx`; [GRO coordinates](https://usegalaxy.eu/datasets/40160950115d555ee5522b5405d36bcb), state `ok`, 88,294 bytes/1,960 atoms, preview begins with lysozyme residues and hydrogen atoms; [ITP restraints](https://usegalaxy.eu/datasets/40160950115d555ed54bacac790d4c8c), state `ok`, 31,304 bytes/1,007 lines with position restraints. All three carry a nonfatal missing-OpenCL-ICD warning.
  - Box setup still pending. Installed `gmx_editconf` exposes box dimensions/type but not a centering option; the GRO coordinates include negative z values, so use a centering-capable Galaxy method rather than risk placing protein outside the box.

```orbit-proposal
proposal_id: prop-20xv57
step_anchor: md-prep-1
label: Fix 1AKI and remove heterogens
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/chemteam/pdbfixer/pdbfixer/1.8.1+galaxy0","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33afc092aac3201fe3b
inputs: [{"slot":"pdb_input","src":"hda","id":"40160950115d555eba43e72f59c7c5aa"}]
overrides: [{"param":"add_atoms","value":"all","rationale":"Fill missing atoms throughout the retained protein, including hydrogens needed for a simulation-ready structure."},{"param":"keep_heterogens","value":"none","rationale":"Remove non-protein heterogens, including crystallographic waters, so the prepared input is protein-only."},{"param":"replace_nonstandard","value":false,"rationale":"Avoid unnecessary residue substitution in the deposited lysozyme sequence."},{"param":"add_residues","value":false,"rationale":"Do not invent unresolved residues/loops; retain the experimentally resolved protein model."},{"param":"ph","value":7,"rationale":"Use near-neutral protonation conditions for adding hydrogens."},{"param":"solvent|box|water_box","value":"false","rationale":"Defer box construction and solvation to the GROMACS setup/solvation steps."},{"param":"solvent|positive_ion","value":"Na+","rationale":"Sodium is a conventional counterion; no PDBFixer solvation is enabled in this step."},{"param":"solvent|negative_ion","value":"Cl-","rationale":"Chloride is a conventional counterion; no PDBFixer solvation is enabled in this step."},{"param":"solvent|ionic_strength","value":0,"rationale":"Do not add salt here; the downstream GROMACS step will add only the counterions needed for neutrality."}]
predicate: {"kind":"exists_with_ext","ext":"pdb","min_count":1}
assertions: []
template_digest: d3966bcbef2390a8a89d6838ed12742aaaa66ed08566ab26e7ffd3f5a74587ed
created_at: 2026-11-30T15:08:01.695Z
spec_revision: ad098e025648660fe7857f76e1feda230b1d7728f5a96c3fb14b63db8abf82ab
```

```orbit-job
job_id: 4838ba20a6d867655cc9e7a9a3c9c12c
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: md-prep-1
label: PDBFixer protein-only preparation
tool_id: toolshed.g2.bx.psu.edu/repos/chemteam/pdbfixer/pdbfixer/1.8.1+galaxy0
submitted_at: 2026-11-30T15:08:48.038Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:31:24.076Z
attempt_id: 01M8PG0Q15XDR8AQ7JAQDQP6WX
history_id: 11ac94870d0bb33afc092aac3201fe3b
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d867655cc9e7a9a3c9c12c","tool_id":"toolshed.g2.bx.psu.edu/repos/chemteam/pdbfixer/pdbfixer/1.8.1+galaxy0","tool_version":"1.8.1+galaxy0","state":"ok","outputs":[{"id":"40160950115d555e476fdcbf78fd60b1","ext":"pdb"}]}]
```

```orbit-proposal
proposal_id: prop-k5a03r
step_anchor: md-prep-1
label: GROMACS force-field setup
target: {"kind":"tool","tool_id":"toolshed.g2.bx.psu.edu/repos/chemteam/gmx_setup/gmx_setup/2021.3+galaxy0","version":"unpinned"}
server_url: https://usegalaxy.eu
history_id: 11ac94870d0bb33afc092aac3201fe3b
inputs: [{"slot":"pdb_input","src":"hda","id":"40160950115d555e476fdcbf78fd60b1"}]
overrides: [{"param":"water","value":"tip3p","rationale":"Use TIP3P water consistently for the later GROMACS solvent box."},{"param":"ff","value":"amber99sb-ildn","rationale":"Use a widely used protein force field with side-chain dihedral refinements for lysozyme."},{"param":"ignore_h","value":true,"rationale":"Regenerate hydrogens in GROMACS using Amber-compatible atom naming rather than retain PDBFixer-added hydrogen coordinates."},{"param":"capture_log","value":false,"rationale":"The regular report output is sufficient for setup verification; detailed logging is not needed."}]
predicate: {"kind":"exists_with_ext","ext":"gro","min_count":1}
assertions: []
template_digest: d9e5b24166eb230e7b05af46912c954b3f9315c3c541dc3e5d4e158871b2191f
created_at: 2026-11-30T15:32:26.286Z
spec_revision: edb53fb1e769e79773a6c00d8a254b55e476434e3f2453b56cc1f8ce7dc38087
```

```orbit-job
job_id: 4838ba20a6d86765ee539a2c14a5bf9d
galaxy_server_url: https://usegalaxy.eu
notebook_anchor: md-prep-1
label: GROMACS force-field setup
tool_id: toolshed.g2.bx.psu.edu/repos/chemteam/gmx_setup/gmx_setup/2021.3+galaxy0
submitted_at: 2026-11-30T15:33:00.944Z
status: completed
summary: ""
server_verified: true
galaxy_state: ok
last_polled_at: 2026-11-30T15:34:00.234Z
attempt_id: 01M8PHD1WF4XZSVQ6FNS7WRYAH
history_id: 11ac94870d0bb33afc092aac3201fe3b
submitted_by: harness
enrichment: complete
enrichment_attempts: 1
jobs: [{"job_id":"4838ba20a6d86765ee539a2c14a5bf9d","tool_id":"toolshed.g2.bx.psu.edu/repos/chemteam/gmx_setup/gmx_setup/2021.3+galaxy0","tool_version":"2021.3+galaxy0","state":"ok","outputs":[{"id":"40160950115d555e48f0823347d015f7","ext":"top"},{"id":"40160950115d555ee5522b5405d36bcb","ext":"gro"},{"id":"40160950115d555ed54bacac790d4c8c","ext":"itp"}]}]
```

```orbit-session
id: 01a22cfa-0f42-74d1-add3-608eb1db66c2
started_at: 2026-11-30T15:04:00.825Z
ended_at: 2026-11-30T15:40:45.627Z
notebook: notebook.md
orphaned_active_steps: 0
```
