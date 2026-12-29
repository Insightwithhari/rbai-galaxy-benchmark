I submitted the requested pipeline in **“rbai-bench md 1795927266011”**, but it has **not completed**: Galaxy’s PDB retrieval jobs are still running with no data produced yet, so the downstream jobs are waiting.

The submitted steps and settings are:
- Retrieve PDB **1AKI**; remove heterogens using PDBFixer with **“keep heterogens: None”** (no other fixing options enabled).
- GROMACS initial setup: **OPLS/AA**, **SPC/E**.
- Structure configuration: **cubic box**, **1.0 nm**.
- Solvation: **SPC** water configuration, **neutralize**, **0.0 M** added salt.
- Energy minimization: **steepest descent**, **50,000 steps**, **EM tolerance 1000**.

The output datasets are in the history, but remain pending until Galaxy finishes retrieving the PDB input.