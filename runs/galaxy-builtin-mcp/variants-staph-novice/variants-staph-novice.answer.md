I set this up in **“rbai-bench variants 1796061260537”**: the five Zenodo files are in the history, the R1/R2 reads are paired, and I submitted a haploid bacterial variant-calling workflow against the wildtype reference.

**I can’t yet report which mutations were found.** Galaxy still shows the uploaded files as **queued** and the workflow jobs as **new/scheduled**, so there are no completed calls or gene-effect annotations to interpret. I won’t infer differences without those results.

One format caveat: the workflow expects its annotation input as **GTF**, while your annotation file is **GFF**. That may need conversion or a workflow that uses the supplied **GenBank** annotation before the effect-annotation step can succeed.

The submitted workflow is invocation `0e5ac07373591b66`. Its planned outputs include a called-variants VCF and an annotated-variants table, but they are not ready yet.