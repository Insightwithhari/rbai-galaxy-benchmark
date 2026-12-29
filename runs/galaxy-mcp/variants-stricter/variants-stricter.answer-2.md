I made a second list using **alternate-allele read support** (`AO ≥ 20`), rather than total site depth (`DP`). **7 of the original 18 variants remain; 11 drop out.** I left the original list unchanged.

### Dropped: fewer than 20 alternate-supporting reads

| Position | Difference | AO | Original annotation |
|---:|---|---:|---|
| 102,969 | G→C | 16 | `spa`, synonymous |
| 103,379 | GAAAATAG→GAAATAG | 11 | `spa–sarS` intergenic deletion |
| 106,722 | GTTTTTAAC→GTTTTTTAAC | 11 | `yfiY`, frameshift |
| 109,833 | T→A | 17 | `iucC`, initiator-codon variant |
| 129,881 | GT→AA | 19 | `deoD`, missense |
| 138,877 | G→C | 14 | `WILD_00125`, missense |
| 138,920 | A→G | 10 | `WILD_00125`, missense |
| 138,954 | A→G | 10 | `WILD_00125`, missense |
| 160,547 | GTC→GC | 18 | `gnu–wecC` intergenic deletion |
| 176,122 | TAATAC→TAAAAATAC | 7 | `srfAB`, in-frame insertion |
| 190,866 | GTTTTCTT→GTTTCTT | 18 | `brnQ`, frameshift |

The **strict VCF** and a separate history notebook, **“Strict variant list: at least 20 alternate reads,”** are saved in your history. The original annotated VCF and notebook remain unchanged. This cutoff is a read-support filter, not independent validation of the remaining calls.