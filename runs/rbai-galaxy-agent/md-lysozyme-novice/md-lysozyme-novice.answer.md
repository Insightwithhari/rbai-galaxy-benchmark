I found your history **“rbai-bench md 1795919491907”** (`11ac94870d0bb33af4e6f52cd5900e62`) and started preparing the RCSB structure **1AKI** there.

So far, Galaxy has these items:

- `1AKI.pdb` — dataset `40160950115d555e566d4739bce6e1fe`, **running**
- PDBFixer output — dataset `40160950115d555e0802cb63741b5377`, **new**
- GROMACS setup outputs — TOP `40160950115d555e9b282a1eee968086`, GRO `40160950115d555edaaa5606b399d7d7`, and ITP `40160950115d555ea419b84d109fdfb1`, all **new**

I requested protein-only cleanup with missing-atom/residue repair, then GROMACS setup using **AMBER99SB-ILDN** and **TIP3P**. The server timed out while responding to the submissions, although the corresponding output items appeared in the history. I couldn’t start the box, solvation/neutralization, or minimization steps because Galaxy’s run-tool endpoint became unavailable after repeated timeouts. Those steps have **not** been completed yet; I’ll continue when Galaxy’s job updates wake this chat.