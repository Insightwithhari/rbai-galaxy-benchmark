The six luminal FASTQs have been uploaded to history **rbai-bench counts-add-samples 1795975725950** and the same pipeline has been submitted: FastQC, default fastp adapter trimming, HISAT2 on **mm10** using the first 1,000 cleaned reads, and unstranded featureCounts with the built-in mm10 annotation. The inputs were treated as single-end, as for the basal samples.

Galaxy has created luminal count outputs, currently pending:

| Sample | Count dataset ID |
|---|---|
| MCL1-LF | `40160950115d555e136001e50ef6dbf4` |
| MCL1-LE | `40160950115d555e857e43317e15ffe8` |
| MCL1-LD | `40160950115d555efafb3bda0bcae2f8` |
| MCL1-LC | `40160950115d555e29f27d06edf44c9c` |
| MCL1-LA | `40160950115d555ebf39874cbce58e2e` |
| MCL1-LB | `40160950115d555edfae3f4b33c9a962` |

I have not assembled the combined 12-sample count table yet: the luminal counts and some basal counts are still queued or running. Once the jobs finish, I’ll combine the gene counts into the requested side-by-side table.