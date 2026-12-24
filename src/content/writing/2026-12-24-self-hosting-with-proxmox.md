---
title: "Self-Hosting with Proxmox "
description: >-
  This article documents the process of building a homelab using an old laptop
  running Proxmox VE. It explores the networking challenges of running virtual
  machines over a Wi-Fi connection, explains why conventional Linux bridging
  doesn't work in Wi-Fi station mode, and discusses how Proxy ARP, IP
  forwarding, and DHCP relay were used to overcome these limitations. It
  concludes with an overview of the resulting network architecture and how it
  provides a foundation for future self-hosted services and networking
  experiments.
pubDate: 2026-12-24
category: Systems
tags:
  - Proxmox
  - Networking
  - Infrastructure
  - Linux
---
## Introduction: Why a homelab?

As a computer science student, I learn by experimenting, getting hands-on experience. Setting up an infrastructure has led me to learn many new things, that no book, YouTube video, or article will ever teach. Setting it up on my own helped me understand how different pieces connect and gave me a perspective on how to debug actual systems.  
Another reason I built a homelab for myself was to provide myself with a platform to experiment with stuff that I could not otherwise, being a As a macOS user gave me some constraints, to overcome it, I decided to build a homelab on my old laptop.

## Hardware and constraints:

| Component | Specification |
| --------- | ------------- |
| Processor | Intel Core i5 |
| Memory | 8 GB DDR4 |
| Storage | 512GB SSD |
| Host OS | Proxmox VE |
| Network | Wi-Fi |

> Due to physical constraints, I had to connect my Proxmox host to the internet over Wi-Fi. What initially seemed like a limitation eventually turned into an interesting networking experiment.

## The networking challenge: Running Proxmox over Wi-Fi

### 1. Why Linux bridges work differently with Ethernet and Wi-Fi

Linux bridges operate at Layer 2 (Data Link Layer), It can be thought of as a virtual ethernet switch, therefore it operates with MAC addresses and not IP addresses.  
From the router's perspective, the VMs are just another Ethernet-connected device.  
This works because Ethernet supports multiple source MAC addresses behind a single physical interface. The physical Ethernet interface can transmit frames originating from different MAC addresses.  
*But Wi-Fi works differently*

### 2. Why Wi-Fi station mode cannot transparently bridge arbitrary VM MAC addresses

My Proxmox Host connects to the router through `wlp1s0`  
This is a Wi-Fi interface operating in **station mode.**  
In a Wi-Fi infrastructure there are two important participants:

- Access Point (AP): My Jio Router
- Station (STA): My Proxmox Host  
The conventional Wi-Fi frame format identifies the transmitting station using its associated MAC address.  
`wlp1s0 -> 192.168.29.151`

Now if a VM sends an Ethernet-frame, it will have its own MAC address, but my Wi-Fi interface is associated with my host's MAC address.  
The access point expects traffic from your associated station, not arbitrary source MAC addresses belonging to devices supposedly sitting behind it.

### 3. Why simply attaching `vmbr2` to `wlp1s0` doesn't work?

```mermaid
flowchart TD 
vmbr2--> wlp1s0
vmbr2-->VM1
vmbr2-->VM2

```

With Ethernet, this is perfectly reasonable.

But this doesn't solve our Wi-Fi limitation. Even if Linux allows you to configure the interface as a bridge port, that doesn't mean the wireless driver and access point can transport arbitrary Ethernet source MAC addresses.  
A Linux bridge cannot override limitations imposed by the Wi-Fi protocol and hardware.

### 4. The architecture I finally settled on:

Instead of trying to force Layer 2 bridging over Wi-Fi, I changed the architecture.  
We used a combination of:

- Layer 3 forwarding
- Proxy ARP
- DHCP Relay  
Instead of transparently extending an Ethernet segment over Wi-Fi, I wanted each VM to appear as an independent device on existing LAN.

Here is the architecture I finally configured:

![](/uploads/infra.png)

This meant your VMs could obtain addresses from the existing router DHCP server and participate in the same IP subnet as your other LAN devices.

Let's understand the two mechanisms that made this possible.

### 5. Proxy ARP

Suppose my Macbook has IP `192.168.29.100` and my VM1 has IP `192.168.29.10`  
Both are in the same `/24` subnet.  
Whenever Mac wants to communicate with my VM, it ll check its own routing table and since both devices are in the same subnet, It will assume that my VM is reachable on local network.  
Therefore , it broadcasts an ARP request.  
Normally any other device would respond to the ARP request with their IP.  
But my VM is actually not connected to the network at Layer 2.  
It sits behind my Proxmox's virtual bridge, so how does my Mac discover it?  
**Proxy ARP** solves this problem.

#### What is Proxy ARP?

Proxy ARP allows one machine to respond to an ARP request on behalf of another machine.  
In our case, Proxmox responds to ARP requests for the VM's IP addresses.

1. **Mac sends an ARP request**

```
	 Who has 192.168.29.10?

```

2. **Proxmox receives the request**  
`parprouted` recognizes that `192.168.29.10` is reachable through `vmbr2`.
3. **Proxmox sends a proxy ARP response**

```
   192.168.29.10 is at
   <Proxmox Wi-Fi MAC>

```

4. **Mac updates its ARP cache**  
It now believes that the VM's IP address is reachable through Proxmox's MAC address.
5. **Mac sends the actual IP packet**  
The Ethernet frame reaches Proxmox, which forwards the packet to the VM through `vmbr2`.

> The Mac believes it is communicating with a device directly connected to its LAN. In reality, Proxmox is acting as an intermediary and forwarding traffic at Layer 3.

#### Why did I use `parprouted`?

I used a daemon called `parprouted` (proxy ARP routing daemon).  
It does more than simply enable the Linux kernel's generic `proxy_arp` setting.  
It listens for ARP traffic on multiple interfaces and dynamically establishes proxy ARP entries and routes for hosts discovered on the opposite interface.  
My configuration was:

```
parprouted vmbr2 wlp1s0

```

This lets two Layer 2 networks communicate through a Layer 3 forwarding device while appearing to share an IP subnet.

### 6. Why did we also need DHCP relay?

Proxy ARP solves the address resolution but it does not solve DHCP.  
We need our router to serve DHCP leases to the VMs.  
DHCP initially uses broadcast packets.

When a VM boots, it sends a DHCP Discover message:

```
Source IP:      0.0.0.0
Destination IP: 255.255.255.255

```

This is a broadcast.  
Routers normally do not forward Layer 2 broadcasts between interfaces.  
Therefore, the DHCP Discover from your VM cannot simply travel through Proxmox to the Jio router.

We used `dhcp-helper` to solve this.  
Our configuration was:

```
DHCPHELPER_OPTS="-i vmbr2 -b wlp1s0"

```

This configured DHCP relay behaviour between the VM-facing bridge and the wireless uplink.  
The process:

1. VM broadcasts DHCP Discover on `vmbr2`.
2. `dhcp-helper` receives the DHCP request.
3. It relays the request towards the DHCP server through `wlp1s0`.
4. The Jio router processes the request.
5. DHCP offers and responses are relayed back to the VM.  
Consequently, your VMs can obtain leases from the existing router rather than requiring a separate DHCP server.

### 7. Putting everything together

These three mechanisms solve different problems.

| Component | Responsibility |
| ---------------------- | ------------------------------------- |
| Linux bridge (`vmbr2`) | Connects VMs to their virtual network |
| IP forwarding | Routes packets between interfaces |
| `parprouted` | Proxy ARP and dynamic routing |
| `dhcp-helper` | Relays DHCP broadcasts |
| `wlp1s0` | Provides the Wi-Fi uplink |

## **Conclusion**

Building this network was probably the most interesting part of setting up my homelab. What initially seemed like a limitation — having only a wireless interface available — turned into an opportunity to understand Linux networking more deeply.

Getting Proxmox to communicate with the outside network while maintaining a separate network for virtual machines required understanding Linux bridges, IP forwarding and Network interfaces . More importantly, it gave me a better appreciation of how these networking components work together.

The current setup is far from a complete homelab, but it provides a foundation to build upon. With the networking layer in place, I can now start experimenting with different operating systems, self-hosted services, internal DNS, network monitoring and eventually more advanced networking concepts.

This is just the beginning. In the next part, I'll explore setting up the actual services and environments that will run on this infrastructure.