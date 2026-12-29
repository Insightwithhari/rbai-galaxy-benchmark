Step 2 is verified: the [filtered PDB](https://usegalaxy.eu/datasets/40160950115d555eaa50291d9e9c7bec) is `ok`, nonempty, and retains the 1AKI header; Galaxy metadata reports 1,001 atoms and zero HET-atoms. I recorded the evidence in the notebook.

Step 3 is proposed using that filtered structure:

| Proposal | Tool | Inputs and parameters |
| --- | --- | --- |
| `prop-sd9y13` | [GROMACS initial setup](https://usegalaxy.eu/?tool_id=toolshed.g2.bx.psu.edu%2Frepos%2Fchemteam%2Fgmx_setup%2Fgmx_setup%2F2021.3%2Bgalaxy0) | Filtered PDB; force field OPLS/AA; water SPC/E; keep hydrogens; detailed log off |

Approve this Galaxy run by typing `/approve prop-sd9y13`.