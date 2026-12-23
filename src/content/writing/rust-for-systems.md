---
title: 'Rust for Systems Work: What Actually Clicked'
description: 'After a year of writing Rust systems tools, a rundown of the ownership patterns that make network daemons and storage engines pleasant to build.'
pubDate: 2026-04-09
tags: ['Rust', 'Systems Programming']
category: 'Systems'
---

I came to Rust from Go and C++, expecting the borrow checker to be the story. A year of systems tools later — a packet inspector, service glue for campus infrastructure — the ownership model is just plumbing. What actually changed how I build things are the patterns that fall out of it.

## Types carry the protocol

My first Rust daemons looked like C with extra steps: parse bytes, check fields, pass strings around. The turning point was encoding state in types. A connection that must handshake before serving became `Connection<Handshaking>` and `Connection<Ready>`, where only the latter has a `request()` method. Invalid state transitions stopped being runtime bugs — they stopped compiling. This cost a couple of generic parameters and bought back every "did we check auth yet" audit.

## Ownership maps to system resources

Buffers, sockets, file handles and locks all have exactly one owner in a well-designed system, and Rust's model makes the code say so. Practical consequences I noticed:

- Passing a buffer to the capture thread by value, and getting it back, replaced the copy-per-packet dance C++ required.
- `Arc<Mutex<…>>` appears rarely — and every appearance is a design smell worth interrogating. Most resolved into message passing over channels.
- RAII closes sockets on every error path. In the C++ version of the same tool, a leaked fd per failed handshake was a real bug for weeks.

## The borrow checker as a design review

The moments the checker complains are usually moments my design was muddy anyway. Splitting a struct so two methods can hold disjoint borrows often reveals that the struct had two responsibilities. Fighting lifetimes in a parser almost always means I am trying to return a view into something I should own or copy. The checker is pedantic about syntax, but the corrections it forces are architectural.

## Where it still costs

The honest list: async trait objects before the recent stabilizations were painful; recursive data structures need `Box` ceremony; and compile times on a lab machine test patience. Error handling with `thiserror`/`anyhow` is good but adds vocabulary a newcomer must learn first.

## Takeaway

Rust's pitch is memory safety, but the day-to-day value in systems work is different: the type system documents protocols, ownership documents resource flow, and the compiler reviews your architecture for free. The borrow checker was never the boss fight — it was the tutorial.
