The approved [`__NEST__` job](https://usegalaxy.eu/jobs/4838ba20a6d8676548111f70947b540d/view) completed, but it produced `list:list`, not the workflow’s required `list:paired`; I’ve recorded that mismatch, and won’t use that output. I’ve prepared a corrected transformation from the verified [paired-read collection](https://usegalaxy.eu/collection/5e530a7fa2e14745/sheet):

| Item | Proposed value |
|---|---|
| Proposal | `prop-7zqy25` |
| Operation | [Galaxy `__APPLY_RULES__`](https://usegalaxy.eu/?tool_id=__APPLY_RULES__), version 1.1.0 |
| History | [rbai-bench variants-writeup 1796050166297](https://usegalaxy.eu/histories/view?id=11ac94870d0bb33aa107f45df2b62dda) |
| Transformation | Label the sample `mutant`; preserve `forward` / `reverse` as the paired level to create `list:paired` |

Please type **`/approve prop-7zqy25`** to run it.