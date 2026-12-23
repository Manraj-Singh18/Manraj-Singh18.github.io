---
title: 'Terminal Packet Inspection Without Wireshark'
description: 'Designing packetcat: a TUI packet inspector with live capture, protocol dissectors and BPF filters — and what raw sockets teach you about the network stack.'
pubDate: 2026-06-14
tags: ['Rust', 'Networking', 'BPF']
category: 'Networking'
---

Wireshark is excellent and I still use it. But half my debugging happens over SSH on a lab machine where I just want "what is on this interface right now" in a terminal pane next to my logs. That gap is why I started [packetcat](https://github.com/Manraj-Singh18/packetcat), a Rust TUI for live capture, protocol dissection and BPF filtering.

## Getting packets the hard way

Reading raw sockets yourself teaches the stack bottom-up. The AF_PACKET path on Linux hands you link-layer frames: you parse Ethernet, then decide whether the payload is IPv4 or ARP, then TCP or UDP, then ports. Three things surprised me:

- **Checksums lie until you check them.** NIC offload means captured TX frames often carry invalid checksums — every dissector needs to treat them as "unknown," not "bad."
- **Snaplen is a design decision.** Truncating at 96 bytes keeps memory flat but hides HTTP bodies; full capture on a busy lab VLAN fills ring buffers in seconds.
- **The kernel drops packets quietly.** `tc` statistics on the AF_PACKET socket showed drops during bursts; the ring buffer size, not the dissector, was the bottleneck.

## BPF filters do the heavy lifting

Compiling a BPF program (via libpcap) and attaching it before capture is dramatically cheaper than filtering in userspace. Filtering TCP port 443 in the kernel: ~0 overhead, ring buffer at 4%. The same filter in userspace: the ring buffer fills with every packet on the segment and the TUI drops frames. The lesson generalizes: push selectivity as close to the source as the API allows.

## The TUI is a state machine, not a widget set

Packet display wants a table; packets arrive at 10k/sec; redrawing per packet is how you burn a core. The fix was the standard one — coalesce updates at ~15 fps and diff the visible window — plus a capture thread feeding a bounded channel. Backpressure matters: when the channel is full, packetcat drops and *counts* the drops rather than silently lagging, because a lagging sniffer shows you the past as if it were the present.

## What's next

Dissectors for DNS and QUIC are next on the list — DNS because it explains half of "why is this slow," QUIC because it breaks every assumption a plaintext dissector makes about ports and visibility. The code stays small on purpose; the goal is a tool I can read completely, not a Wireshark replacement.

## Takeaway

Writing a packet inspector is the most direct networking course I have taken. Every abstraction — offload, filters, ring buffers — exists for a reason that becomes obvious the first time its absence costs you packets.
