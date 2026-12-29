# Last-Line Deduper: fastest Node 22 dedup

![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg) ![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/jhw1106/last-line-deduper-1229/rank.svg) ![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/jhw1106/last-line-deduper-1229/reward.svg)

Keeps each distinct line once, at its last occurrence, in last-occurrence order. `main.ts` works on raw bytes: one pass records each line's start, length and FNV-1a hash (no per-line strings), a backwards open-addressing scan finds last occurrences, and kept lines are copied straight into the output buffer. Reads the only file in `/input`, writes `/output/<id>.out`.
