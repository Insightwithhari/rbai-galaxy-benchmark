I’ve set up the analysis in **“rbai-bench mrsa-chain 1795976171741”** and submitted the downstream analyses, but the results are **not ready yet**—so I can’t reliably list the resistance genes at this point.

- Both paired-read files uploaded successfully.
- SPAdes ran out of memory (8 GB was insufficient), so I switched to **SKESA**, an assembler designed for microbial Illumina reads. Its assembly job is still running.
- I imported and invoked the community IWC **Bacterial Genome Annotation** workflow (Bakta enabled) and **AMR Gene Detection** workflow (including *S. aureus* PointFinder, StarAMR and AMRFinderPlus), using the SKESA contigs as their input. Their results depend on the assembly finishing.
- I did not use the available IWC assembly workflow: it is designed for metagenomic read collections, not this single bacterial isolate.

The workflows and datasets are in the requested history. Once the assembly completes, the annotation and resistance reports should populate there; until then, any gene or resistance call would be premature.