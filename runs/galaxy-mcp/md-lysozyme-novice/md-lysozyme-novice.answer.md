I started the preparation in **“rbai-bench md 1795926769898”**:

- Retrieved **1AKI** and ran PDBFixer to keep the protein only, add missing atoms and hydrogens, and remove heterogens. Its output reports **1,960 atoms, 0 hetero-atoms, chain A**.
- Submitted GROMACS setup with **AMBER99SB-ILDN** and **TIP3P**.
- Set up downstream jobs for a cubic water box with **1.0 nm** clearance, neutralizing ions only (no extra salt concentration), and steepest-descent energy minimization.

**This is not finished yet:** the GROMACS setup job is still running, so the box, solvated/neutralized system, and minimization outputs have not completed or been verified. The downstream jobs are waiting on that setup.