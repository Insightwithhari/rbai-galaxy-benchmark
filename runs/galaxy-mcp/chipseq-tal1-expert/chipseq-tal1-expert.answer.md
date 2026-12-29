I submitted the analysis in **“rbai-bench chipseq 1795925871249”** (history ID `11ac94870d0bb33acbf5e56f0ce4e282`).

- All eight URLs were added as **fastqsanger** datasets.
- Trimmomatic was submitted for each read with **SLIDINGWINDOW:4:20**.
- BWA-MEM was submitted for alignment to the built-in **mm10** index.
- Two MACS2 callpeak jobs were submitted, pooling both TAL1 replicates and both input controls for each cell type, using the mouse effective genome size and q-value cutoff 0.05.
- Three bedtools Intersect intervals jobs were submitted against the MACS2 narrowPeak outputs.

**The jobs have not all finished yet.** The latest history status showed downloads and two alignments still running; downstream jobs are waiting on their inputs. The result datasets are already assigned these HIDs:

- **26:** G1E MACS2 narrow peaks
- **29:** Megakaryocyte MACS2 narrow peaks
- **31:** peaks in both cell types (G1E peaks overlapping Megakaryocyte peaks)
- **32:** G1E-only peaks
- **33:** Megakaryocyte-only peaks

I added this mapping and the analysis settings to the history annotation. The intersection outputs will be usable once their jobs finish.