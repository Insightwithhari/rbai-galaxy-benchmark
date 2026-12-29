# RBAi Galaxy benchmark

This repository holds the benchmark behind the paper **"RBAi Galaxy Agent outperforms existing AI connectors for plain-language data analysis in Galaxy"** (preprint on bioRxiv; the link will be added here).

[Galaxy](https://galaxyproject.org) is an open platform where life scientists run analysis tools in a web browser, and it records every step. The benchmark asks how well an AI model can carry out real Galaxy analyses from a request written in plain words, and it judges every run from Galaxy's own records, never from what the AI says it did.

## What was tested

Four systems answered the same questions, with the same AI model (GPT-6 Luna at medium reasoning effort) and in the same usegalaxy.eu account (Galaxy 26.1):

| System | Made by | How the question was sent |
| --- | --- | --- |
| RBAi Galaxy Agent | RBAi (the authors' company) | RBAi's command line, [rbai-cli](https://www.npmjs.com/package/rbai-cli) |
| galaxy-mcp 1.12.0 | the Galaxy project | a standard MCP client, written with the official TypeScript MCP SDK |
| Galaxy's built-in MCP server | the Galaxy project | the same client |
| Orbit 0.9.1 | the Galaxy project | Orbit's own command line |

Each AI system did the work itself, from the plain-language question. The scripts in `harness/` only sent the question and recorded what happened.

There are two tests:

- **The 42 questions** that all four systems answered: 13 easy, 13 moderate and 16 complex. The complex questions follow eight [Galaxy Training Network](https://training.galaxyproject.org) tutorials from raw data, and the easy and moderate ones cover the everyday work around an analysis.
- **The six multi-step requests**, a separate test of requests that each need several analyses in a row.

## Results

| System | Correct, of the 42 questions | Correct, of the six multi-step requests |
| --- | ---: | ---: |
| RBAi Galaxy Agent | 39 | 6 |
| galaxy-mcp | 27 | 2 |
| Orbit | 17 | 0 |
| Galaxy's built-in MCP server | 16 | 1 |

The paper gives the comparisons between the systems, the results by level of difficulty and the model cost.

## How a run was judged

A question counted as correct only when every one of its checks said yes. Each check reads Galaxy: either how the work was done (the tool and the settings Galaxy recorded for the job) or what it produced (the output file, read whole in its own format). The scoring code counted an output only when Galaxy's records trace it back to the question's own data. Each run was judged once Galaxy had finished every job the system had submitted before its run ended, including jobs that were still waiting in Galaxy's queue at that point. The thresholds come from the tutorials' published results, and every check was tested on reference runs made in Galaxy without any AI before the benchmark.

[docs/how-each-question-was-judged.md](docs/how-each-question-was-judged.md) explains every check of every question in plain words, with each system's result on it and the value each check read.

## What is in this repository

| Folder | What it holds |
| --- | --- |
| `questions/` | Every question's exact text and second message, its task, level and wording, and the tutorial it comes from (`questions.json`, and the same as `questions.csv`). Question keys end in `:novice` for the plain wording and `:expert` for the expert wording. |
| `runs/` | One folder per run: the question as sent, the run's record (every model step, tool call and tool result, as gzipped JSON Lines), the AI's final answer, and `verdict.json` (the verdict, each check's yes or no, the values the checks read, the tokens and the cost). The folder `rbai-galaxy-agent-later-version` holds the 16 runs of the later version that replies once per group of jobs (Section 2.8 of the paper). `runs/index.json` lists every run. |
| `results/` | The paper's results as CSV files, the same numbers as Supplementary Data 1. |
| `harness/` | The code that sent each question to each system and recorded its run, and the scoring code. See [harness/README.md](harness/README.md). |
| `docs/` | How each question was judged, check by check. |

### Runs that were judged by hand

Six runs were judged by hand, because the scoring code could not count a right result. Each one is marked in its `verdict.json`, and [how-each-question-was-judged.md](docs/how-each-question-was-judged.md) gives the evidence. Four are among the 42 questions: a count table made by a text-processing step (Orbit), a DESeq2 design given through a sample sheet (RBAi Galaxy Agent), a gene that SnpEff named by its coordinates (Galaxy's built-in MCP server), and reads that Galaxy unpacked on upload, shown to be the question's files by their SHA-256 fingerprints (galaxy-mcp). Two are multi-step runs of the RBAi Galaxy Agent, in which it made the right table of 12 samples and the right stricter variant list itself and uploaded them to the history, so Galaxy's records do not trace them to the reads.

## How to cite

Please cite the paper (preprint on bioRxiv; the reference will be added here). [CITATION.cff](CITATION.cff) has the details.

## Licences

The code is under the MIT licence ([LICENSE](LICENSE)). The questions, run records, results and documents are under Creative Commons Attribution 4.0 ([LICENSE-DATA.md](LICENSE-DATA.md)). The complex questions follow Galaxy Training Network tutorials, which are themselves under CC BY 4.0. Galaxy, galaxy-mcp and Orbit belong to the Galaxy project and keep their own licences; this repository records how they behaved, and it doesn't include their code.

## Contact

Questions and problems: open an issue, or write to [hari@thedreamlabinnovations.com](mailto:hari@thedreamlabinnovations.com). For a security problem, see [SECURITY.md](SECURITY.md).
