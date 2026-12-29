The approved Nest run finished, but its [output collection](https://usegalaxy.eu/collection/ddd1fbe90873a850/sheet) is `list:list`, not the workflow’s required `list:paired`, so I did not use it. I withdrew the unsuitable Build List proposal before submission and proposed a corrected Apply Rules transformation:

| Item | Value |
|---|---|
| Proposal | `prop-mfgzkv` |
| Tool | `__APPLY_RULES__` 1.1.0 |
| History | [rbai-bench wakes 1796055417683](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33ae13e63ea8842f4d2) |
| Input | [Original paired-read collection](https://usegalaxy.eu/collection/2adcc8dcbadc0535/sheet) |
| Transformation | Group the two mate identifiers under sample `mutant`, then reconstruct the paired layer |

Type `/approve prop-mfgzkv` to run this transformation. I’ll verify its collection type before proposing the corrected variant-workflow run.