I submitted the assembly pipeline in **“rbai-bench assembly 1795923298166”**:

- Both read uploads were requested as `fastqsanger`.
- **fastp** was submitted for paired-end filtering, followed by **Shovill** with estimated genome size **2,914,567 bp**.
- **Quast** and **Bakta** were submitted using the Shovill contigs; Quast was configured without a reference and with the estimated size.

**The work has not finished yet:** Galaxy still shows the R2 upload (`DRR187559_2.fastqsanger.bz2`) as running. The analysis jobs are pending, so their outputs are not ready to review. The R1 upload is complete.