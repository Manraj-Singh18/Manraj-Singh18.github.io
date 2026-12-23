---
title: 'How LSM Trees Actually Store Your Data'
description: 'A walk through write path, memtable flushes, compaction and read amplification in LSM-tree storage engines, with the numbers from my toy kvstore.'
pubDate: 2026-08-21
tags: ['Storage', 'Databases', 'C++']
category: 'Systems'
---

Every database tutorial says LSM trees "convert random writes into sequential ones." True, and useless without the rest of the story — because the same design makes reads slower, compaction does real work in the background, and tuning it wrong is how you get 200 ms p99s. I built [kvstore](https://github.com/Manraj-Singh18/kvstore), a small LSM engine in C++, to understand each piece by measuring it.

## The write path

A write appends to a write-ahead log (WAL), lands in an in-memory memtable (a skiplist in my case), and returns. That is the whole latency story for writes: one fsync to the WAL, everything else is memory. When the memtable crosses a threshold — I used 4 MiB — it becomes an immutable table, a new memtable takes over, and the immutable table is flushed to disk as an SSTable: a sorted run of key-value pairs with a sparse block index.

Sequential I/O is why this is fast. My benchmark on laptop NVMe: about 180k writes/sec with a 4 KiB value, versus roughly 22k for a naive B-tree with page splits. The WAL fsync dominates everything; batching a group commit of 32 writes bought another 1.4x almost for free.

## Reads pay for write speed

A lookup may require checking the memtable, then every SSTable from newest to oldest. Bloom filters fix most of this: a 10-bit-per-key filter cuts disk checks for absent keys from O(tables) to roughly one per level. For present keys, the sparse index narrows it to one block. My measured read of a hot key: about 15 µs; a cold key buried in level 4: about 400 µs. That gap *is* read amplification, and it is the price LSM trees charge for their write throughput.

## Compaction is the engine's heartbeat

Flushed tables accumulate in level 0 and make reads worse linearly, so compaction merges them down into levels, dropping shadowed and deleted keys (tombstones). Tuning decisions I did not expect to matter:

- **Size ratios between levels.** The classic 10x keeps total I/O manageable; I tried 4x and read latency dropped slightly while compaction I/O tripled.
- **Rate limiting.** Unthrottled compaction on a shared disk stalled foreground writes for 80 ms during a flush storm. A modest rate cap made the tail latency flat.
- **Stopping writes.** If L0 grows past a limit, writes must block. Hitting that ceiling is a design failure, not a runtime event — the limit exists to keep you honest about compaction throughput.

## Takeaway

LSM trees are a trade made explicit: buy write throughput with background I/O and slower cold reads. Building one made the constants real — 180k writes/sec, 15 µs hot reads, 400 µs cold — and those numbers explain every design decision in production engines far better than any diagram does.
