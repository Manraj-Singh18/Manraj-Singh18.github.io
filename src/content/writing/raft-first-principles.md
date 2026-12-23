---
title: 'Building Raft From First Principles'
description: 'What implementing Raft leader election and log replication taught me about distributed consensus — and the bugs that only appear with real networks.'
pubDate: 2026-10-02
tags: ['Raft', 'Go', 'Distributed Systems']
category: 'Distributed Systems'
---

Reading the Raft paper feels like understanding consensus. Implementing it feels like being wrong, repeatedly, until the tests pass. I wrote [raft-lite](https://github.com/Manraj-Singh18/raft-lite) — a small Go implementation with a pluggable transport — to close that gap, and it worked: I now understand the parts I previously skimmed.

## Leader election is mostly about timers

The core election loop fits in a page: followers randomized-timer themselves into candidates, candidates solicit votes, majorities promote leaders. The subtlety is entirely in the details. Election timeouts must be randomized (otherwise split votes repeat forever), heartbeats must be far more frequent than the minimum timeout (otherwise elections trigger under load), and the log-up-to-date check during voting must compare *both* term and index — comparing only index lets stale logs win elections.

My first implementation failed the "partitioned minority keeps serving" test because I let followers answer client reads. Raft solves this indirectly: reads go through the leader, and even then need either a lease or a round-trip quorum check to avoid stale answers. I chose the quorum check because a lease depends on clock assumptions I did not want to make.

## Log replication: the index bookkeeping is the algorithm

Replication looks simple until you count indexes. My off-by-one collection after two weeks:

- `nextIndex` and `matchIndex` must be updated even when `AppendEntries` fails, or a lagging follower never catches up.
- The commit index advances only when a majority *acknowledged* an entry from the *current* term — the paper's Figure 8 case, where committing old-term entries can resurrect overwritten data.
- Retries need backoff; a follower receiving ten duplicate `AppendEntries` per heartbeat interval will spend its CPU on deduplication.

## What the network layer changes

With an in-memory transport, everything passes. The moment I added 30–80 ms of jitter and a 1% drop rate, three latent bugs surfaced: a candidate that never stepped down after losing leadership (missed higher-term heartbeats), an RPC client without a deadline (a dropped request froze a peer for seconds), and unbounded retransmission queues during partitions. Real networks are not lossy because they are broken — they are lossy because they are real, and the algorithm must be correct under that assumption.

## Testing made the difference

Deterministic simulation tests — running many seeds with an injected scheduler that can reorder, delay and drop messages, while a linearizability checker validates every client operation — found more bugs in one night than my handwritten scenario tests found in two weeks. If you implement Raft for learning, write the simulator first. It is the single highest-leverage piece of the project.

## Takeaway

Consensus papers read like prose; the implementations are indexes, timers and retries. Building raft-lite did not make Raft simple — it made the complexity legible, which is the more useful outcome.
