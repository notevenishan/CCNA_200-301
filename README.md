# CCNA (200-301 v2.0) – Simplified Study Notes

Concise, domain-wise study notes for the Cisco CCNA exam, written to the **v2.0 blueprint** (first test date 3 February 2027), plus an interactive study portal built from them. The portal has a chapter reader with readiness tracking, a simulated IOS config lab, a subnetting trainer, exam-style drills (flash cards, fill-in-the-blank, drag-and-drop, exhibit reading), original practice papers with a timed mock exam, a last-day cram sheet, and an assistant that answers questions from the notes.

**[Open the study portal →](https://wwwin-github.cisco.com/pages/ikataria/CCNA_200-301/)**

These notes are built from:

- The official exam topics, [200-301 CCNA v2.0](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics), and for the bridge page [200-301 CCNA v1.1](https://learningnetwork.cisco.com/s/ccna-exam-topics).
- Cisco's announcement of the v2.0 blueprint (May 2026), the Cisco exam page, Cisco IOS XE configuration guides, and independent v1.1-to-v2.0 comparisons.

Each domain file has the same layout:

1. **Core notes**: the simplified theory, one section per official objective, numbered exactly as Cisco numbers them.
2. **Exam patterns**: how each topic is usually asked, and the answer to pick. These become the flash cards.
3. **Exam traps**: the mistakes that cost marks.

## Exam facts

| Item | Value |
| --- | --- |
| Exam | 200-301 CCNA, Implementing and Administering Cisco Solutions |
| Version | **v2.0 from 3 February 2027**. v1.1 is testable until 2 February 2027 |
| Time | 120 minutes. Cisco does not publish the item count; candidates report about 100 |
| Question types | Multiple choice (single and multi), drag-and-drop, exhibit reading, and hands-on **lab items** on IOS |
| Labs | Come first, take 8–10 minutes each, are partially graded, and cannot be revisited |
| Price | USD 300, or Cisco Learning Credits |
| Passing score | Not published. Aim for 85% or higher on the practice papers |
| Validity | Three years |

## Domains and weights

| # | Domain | Weight | Notes file |
| --- | --- | --- | --- |
| 1 | Network Infrastructure and Connectivity | **25%** | [01-network-infrastructure-and-connectivity.md](01-network-infrastructure-and-connectivity.md) |
| 2 | Switching and Network Access | **25%** | [02-switching-and-network-access.md](02-switching-and-network-access.md) |
| 3 | IP Routing | 20% | [03-ip-routing.md](03-ip-routing.md) |
| 4 | Network Services and Security | 20% | [04-network-services-and-security.md](04-network-services-and-security.md) |
| 5 | AI, and Network Operations and Management | 10% | [05-ai-and-network-operations.md](05-ai-and-network-operations.md) |
| – | Topics tested only on v1.1 | – | [98-v1.1-bridge.md](98-v1.1-bridge.md) |
| – | Last-day revision | – | [99-last-day-cheat-sheet.md](99-last-day-cheat-sheet.md) |

## What changed from v1.1

v2.0 is the first major CCNA blueprint change since 2019. The verbs moved: v1.1 had no "troubleshoot" or "diagnose" objectives, while about 30% of v2.0's 29 objectives use them. Expect to read `show` output and find the fault, and to configure in the lab items.

| Change | Topics |
| --- | --- |
| Domains | Six domains became five. IP Services was split up; Automation and Programmability became AI, and Network Operations and Management |
| New or expanded | Agentic AI, choosing a generative AI prompt, management approaches (device, cloud, controller, automation, IaC), OSPFv3, HSRP and VRRP status, SFTP/SCP, PAT on IOS XE, DNS record diagnosis, IPsec protocols and modes, ACL types, storm control, RA guard, PoE and edge-host ports, SVIs, CDP/LLDP documentation checks, packet captures, DHCPv4 troubleshooting, client troubleshooting on Windows, macOS and Linux |
| Dropped as objectives | TCP vs UDP, topology architectures, switching concepts, IPv6 anycast and multicast, VRFs, BPDU filter, wireless architectures and AP modes, the WLC GUI, NTP, QoS, TFTP/FTP, security program elements, password policy, SDN architecture, REST APIs, JSON, Terraform |
| Verb changes | Rapid PVST+ moved from interpret to configure; Ansible from recognize to use; FHRP from describe to interpret the operational status |

Sitting before 3 February 2027? Study the five chapters, then the [v1.1 bridge](98-v1.1-bridge.md) for the dropped topics.

## Suggested 4-week plan

| Week | Focus |
| --- | --- |
| 1 | Domains 1 and 2: addressing, subnetting, interfaces, VLANs, trunks and EtherChannel. Do 20 subnetting-trainer questions a day until each takes under 30 seconds. Complete the edge-port, trunk, LACP and SVI config labs. |
| 2 | Domains 2 and 3: spanning tree, routing tables, static routes, OSPFv2, OSPFv3, HSRP and VRRP. Complete the STP, static route, OSPF, OSPFv3 and HSRP labs. Explain every exhibit in the Read-the-exhibit drill out loud before you answer. |
| 3 | Domains 4 and 5: AAA, SCP, NAT, DNS, IPsec, ACLs, Layer 2 security, AI, SNMP, Ansible and syslog. Complete the SSH, AAA, NAT, ACL, Layer 2 security and operations labs. Flash-drill every exam pattern until you get each one right twice. |
| 4 | Domains 1, 2, 3, 4 and 5 under exam conditions. Take a timed mock exam every other day and retry every miss. Rebuild two labs from memory with no hints. Read the cram sheet the night before. |

## Exam-day tips

- **Labs come first.** Read every task before typing, configure, then verify with `show` commands. You cannot go back to a lab once you leave it, and partial credit counts, so finish every task you can.
- **Budget time.** Five labs at 8–10 minutes leaves well under a minute per remaining item. Never sink five minutes into one multiple-choice question.
- **Exhibit first.** Read the output before the options and note the facts that matter: interface state, counters, prefixes, AD/metric, port roles.
- **Subnet on autopilot.** Write the block-size table (128, 64, 32, 16, 8, 4) on the whiteboard at the start.
- **Multi-select** questions tell you how many to pick. Rule out the wrong options first.
- **Verify AI output** against the evidence: if a recommended change would replace a VLAN list, remove a protection or end in an implicit deny, it is wrong.
