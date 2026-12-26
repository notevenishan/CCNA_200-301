import { Binary, Puzzle, ScanEye, SquareTerminal, TextCursorInput, Zap, type LucideIcon } from "lucide-react";
import { data } from "./study";
import { fillBlanks } from "./fillBlanks";
import { exhibits } from "./exhibits";
import { matcherSets } from "./matchers";
import { labs } from "./labs";

export interface DrillMode {
  id: "lab" | "subnet" | "flash" | "fill" | "match" | "exhibit";
  title: string;
  examType: string;
  description: string;
  count: string;
  icon: LucideIcon;
  prefix: string;
}

export const drillModes: DrillMode[] = [
  {
    id: "lab",
    title: "Config lab",
    examType: "Hands-on lab items",
    description: "A simulated IOS terminal. Type real commands, abbreviations included, and watch each task tick off as the running config takes shape.",
    count: `${labs.length} labs`,
    icon: SquareTerminal,
    prefix: "lab-",
  },
  {
    id: "subnet",
    title: "Subnetting trainer",
    examType: "Speed drill for IPv4 and IPv6",
    description: "Endless generated questions: network, broadcast, host range, masks for N hosts, valid hosts and EUI-64, with a worked answer every time.",
    count: "unlimited",
    icon: Binary,
    prefix: "sn-",
  },
  {
    id: "flash",
    title: "Flash-drill",
    examType: "Single / multi-select MCQ",
    description: "Every exam pattern from the chapters as a card. Recall and self-grade, or pick from four plausible answers.",
    count: `${data.patterns.length} cards`,
    icon: Zap,
    prefix: "d",
  },
  {
    id: "fill",
    title: "Fill in the blank",
    examType: "IOS config completion",
    description: "Complete trunk, EtherChannel, OSPF, NAT, ACL, DHCP, AAA and Ansible snippets from a token bank with look-alike distractors.",
    count: `${fillBlanks.length} exercises`,
    icon: TextCursorInput,
    prefix: "fb-",
  },
  {
    id: "match",
    title: "Drag and drop",
    examType: "Matching and sorting",
    description: "Administrative distances, syslog levels, STP roles, DNS records, PoE classes, IPv6 types, AAA, interface faults and more.",
    count: `${matcherSets.length} sets`,
    icon: Puzzle,
    prefix: "m-",
  },
  {
    id: "exhibit",
    title: "Read the exhibit",
    examType: "Exhibit-based troubleshooting",
    description: "The exhibit appears alone first: show output, routing tables, captures, syslog, client output and AI recommendations.",
    count: `${exhibits.length} exhibits`,
    icon: ScanEye,
    prefix: "ex-",
  },
];
