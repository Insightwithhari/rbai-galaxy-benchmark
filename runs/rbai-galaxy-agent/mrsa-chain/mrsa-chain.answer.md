I found and imported the IWC community workflows for bacterial assembly, bacterial genome annotation, and AMR-gene detection. Both supplied read files uploaded successfully; I also decompressed them to FASTQ for workflow compatibility.

I noticed the assembly workflow specifies **adapter-trimmed** reads, while these inputs are raw reads. I canceled the initial assembly invocation before using it for downstream analysis and started the IWC raw-read quality and trimming workflow first. It is in Galaxy history **rbai-bench mrsa-chain 1795977002592**.

- Raw-read QC/trimming invocation: `f20ebaf539c14cac` — state **new**.
- Initial assembly invocation: `5cec6138ea2cb180` — **cancelled**; it will not be used for the analysis.

When the QC workflow finishes, I’ll pass its trimmed reads into assembly, then feed the assembly into annotation and AMR screening. No genome or resistance-gene findings are available yet.