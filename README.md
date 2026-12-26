# CCNA 200-301 v2.0 – Study Notes and Interactive Portal

[![Exam](https://img.shields.io/badge/Cisco-CCNA%20200--301-1BA0D7?logo=cisco&logoColor=white)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)
[![Blueprint](https://img.shields.io/badge/blueprint-v2.0%20(from%203%20Feb%202027)-0B6BCB)](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics)
[![v1.1 bridge](https://img.shields.io/badge/v1.1-bridge%20included-F5B454)](98-v1.1-bridge.md)
[![Built with](https://img.shields.io/badge/built%20with-React%20·%20TypeScript%20·%20Vite-5FE0A4)](portal)

**Compass** is a free, open study kit for the Cisco CCNA exam: concise domain-wise notes written to the new **v2.0 blueprint**, and an interactive study portal generated from them, with a simulated IOS config lab, a subnetting trainer, exam-style drills, original practice papers and an AI study assistant.

**Live portal:** [wwwin-github.cisco.com/pages/ikataria/CCNA_200-301](https://wwwin-github.cisco.com/pages/ikataria/CCNA_200-301/) (Cisco internal) · [notevenishan.github.io/CCNA_200-301](https://notevenishan.github.io/CCNA_200-301/) (public)

## Highlights

| Feature | What you get |
| --- | --- |
| **Chapter notes** | Five domains, one section per official v2.0 objective, numbered exactly as Cisco numbers them, with readiness tracking weighted by exam percentage |
| **Config lab** | A simulated IOS XE terminal with real modes, abbreviations, Tab expansion and a live running-config. Sixteen labs tick off tasks as you type: SSH, VLANs, trunks, LACP, SVIs, Rapid PVST+, static routes, OSPFv2/v3, HSRP, DHCP, NAT/PAT, ACLs, Layer 2 security, AAA, syslog/SNMPv3/SCP |
| **Subnetting trainer** | Unlimited generated questions (network, broadcast, host range, masks for N hosts, valid hosts, EUI-64) with worked answers, streaks and per-skill accuracy |
| **Exam-style drills** | Flash cards for every exam pattern, fill-in-the-blank IOS snippets, drag-and-drop sets and exhibit-first troubleshooting questions |
| **Practice papers** | 205 original questions with explanations, practice by domain, a 60-question mock weighted like v2.0 against a 75-minute clock, and a retry list |
| **AI assistant** | Answers from the notes with section citations, subnet and EUI-64 maths, quizzes on any topic, and navigation to any chapter, drill or lab. Works offline; optionally connect an OpenAI-compatible or Anthropic model with your own key |
| **Review tools** | Last-day cram sheet, a 4-week study plan, quick-reference drawer and instant search across every table |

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

| # | Domain | Weight | Notes |
| --- | --- | --- | --- |
| 1 | Network Infrastructure and Connectivity | **25%** | [01-network-infrastructure-and-connectivity.md](01-network-infrastructure-and-connectivity.md) |
| 2 | Switching and Network Access | **25%** | [02-switching-and-network-access.md](02-switching-and-network-access.md) |
| 3 | IP Routing | 20% | [03-ip-routing.md](03-ip-routing.md) |
| 4 | Network Services and Security | 20% | [04-network-services-and-security.md](04-network-services-and-security.md) |
| 5 | AI, and Network Operations and Management | 10% | [05-ai-and-network-operations.md](05-ai-and-network-operations.md) |
| – | Topics tested only on v1.1 | – | [98-v1.1-bridge.md](98-v1.1-bridge.md) |
| – | Last-day revision | – | [99-last-day-cheat-sheet.md](99-last-day-cheat-sheet.md) |

Each domain file has the same layout:

1. **Core notes**: the simplified theory, one section per official objective, with working IOS configs and real `show` output.
2. **Exam patterns**: how each topic is usually asked, and the answer to pick. These become the flash cards.
3. **Exam traps**: the mistakes that cost marks.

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

## Run the portal locally

Requires Node.js 22 or later.

```bash
git clone https://github.com/notevenishan/CCNA_200-301.git
cd CCNA_200-301/portal
npm install
npm run dev      # http://localhost:5173
npm run build    # content audit + typecheck + static build in dist/
```

The build fails if any heading, table row or list item in the notes is dropped, if an official objective or a required table is missing, if any drill or question links to a section that does not exist, if an answer key is malformed, or if any config lab cannot be completed from its own hints. See [portal/README.md](portal/README.md) for the architecture, keyboard shortcuts and deployment.

## Repository layout

| Path | Contents |
| --- | --- |
| `01-…` to `05-…` | Domain notes (the source of the portal's chapters, flash cards and drag-and-drop sets) |
| `98-v1.1-bridge.md` | Topics tested only on v1.1 |
| `99-last-day-cheat-sheet.md` | Cram sheet |
| `portal/` | The React + TypeScript + Vite study portal |
| `portal/src/data/papers/` | Practice-paper questions, one file per domain |
| `portal/src/data/labs.ts`, `portal/src/lib/ios.ts` | Config labs and the IOS CLI simulator |

## Sources

- Cisco: [200-301 CCNA v2.0 exam topics](https://learningnetwork.cisco.com/s/ccna-v2-exam-topics), [v1.1 exam topics](https://learningnetwork.cisco.com/s/ccna-exam-topics), the [CCNA exam page](https://www.cisco.com/site/us/en/learn/training-certifications/exams/ccna.html) and the May 2026 announcement of the v2.0 blueprint.
- Cisco IOS XE configuration guides for command syntax and defaults.
- Independent v1.1-to-v2.0 comparisons and exam-format reports, cross-checked against the official topic lists.

All notes, labs and practice questions are original. No exam dumps or copyrighted question banks are used.

## Disclaimer

This is an independent study resource. It is not affiliated with, endorsed by or sponsored by Cisco Systems, Inc. Cisco, CCNA and Cisco IOS are trademarks of Cisco Systems, Inc. Exam details can change; always confirm against Cisco's official exam topics before you book.

## Author

Made by **Ishan Kataria**. Sister project: [CCNA Automation (200-901) study portal](https://wwwin-github.cisco.com/ikataria/CCNA_200-901).
