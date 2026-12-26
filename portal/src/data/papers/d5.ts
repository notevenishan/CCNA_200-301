import { dnd, multi, single, type Draft } from "./build.ts";

const questions: Draft[] = [
  // ---------- 5.1 Agentic AI ----------
  single({
    section: "d5-5-1",
    prompt: "Which statement best describes how agentic AI differs from a generative AI chat assistant in network operations?",
    options: [
      "Agentic AI only produces text answers and never interacts with devices or systems.",
      "Agentic AI is a larger language model trained only on network data.",
      "Agentic AI pursues a goal by planning steps, calling tools, observing the results and iterating.",
      "Agentic AI replaces the language model with fixed, pre-written scripts.",
    ],
    answer: 2,
    explain:
      "Generative AI answers a prompt with content. An agent wraps a model in a loop: plan, act through tools (APIs, MCP servers, CLI), observe the results, and repeat until the goal is met or a human must decide.",
  }),
  single({
    section: "d5-5-1",
    prompt: "Refer to the exhibit. Which statement about this AI agent run is true?",
    exhibit: `Goal: Find why users in VLAN 40 cannot reach their gateway 10.40.0.1
[plan]    Check the SVI status on DSW1
[tool]    mcp.netops.run_show(device="DSW1", command="show ip interface brief | include Vlan40")
[result]  Vlan40   10.40.0.1   YES NVRAM  administratively down  down
[plan]    The SVI is shut down. Propose a change.
[propose] interface Vlan40 / no shutdown
[status]  Waiting for approval from the on-call engineer (change CHG-20417)`,
    lang: "text",
    options: [
      "The agent gathered evidence through an MCP tool and is pausing for human approval before changing anything.",
      "The agent has already applied no shutdown to Vlan40.",
      "The agent used an SNMP Set to read the interface status.",
      "MCP is the language model that produced the plan.",
    ],
    answer: 0,
    explain:
      "The Model Context Protocol (MCP) exposes tools, here a read-only show command, that the model can call. The run stops at a proposal awaiting approval, which is the human-in-the-loop guardrail for changes.",
  }),
  multi({
    section: "d5-5-1",
    prompt: "A team lets an AI agent troubleshoot production routers. Which three practices are appropriate guardrails? (Choose three.)",
    options: [
      "Give the agent a read-only account that can run only show commands.",
      "Rely on a system prompt that tells the agent never to change the configuration.",
      "Require a human to approve any configuration change the agent proposes.",
      "Give the agent privilege 15 on all devices so it can fix issues faster.",
      "Roll out approved changes to a small pilot group first, with a tested rollback plan.",
      "Let the agent follow instructions it finds in ticket text and syslog messages.",
    ],
    answer: [0, 2, 4],
    explain:
      "Least privilege, human approval and staged rollout with rollback limit the damage from a wrong action. A system prompt is guidance, not enforcement. Text inside tickets or logs is untrusted data that can carry prompt injection.",
  }),
  single({
    section: "d5-5-1",
    prompt: "Refer to the exhibit. What should the engineer do with the AI assistant's recommendation?",
    exhibit: `SW1#show running-config interface GigabitEthernet1/0/48
interface GigabitEthernet1/0/48
 description Uplink to DSW1
 switchport trunk allowed vlan 10,20
 switchport mode trunk

AI assistant: "VLAN 30 users cannot reach DSW1 because VLAN 30 is not
allowed on the uplink. Apply this to Gi1/0/48:
  switchport trunk allowed vlan 30"`,
    lang: "ios",
    options: [
      "Apply it as written; it adds VLAN 30 to the existing allowed list.",
      "Reject it; a trunk that carries VLANs 10 and 20 cannot also carry VLAN 30.",
      "Apply it, then add no switchport mode trunk so VLAN 30 becomes the access VLAN.",
      "Change it to switchport trunk allowed vlan add 30; as written it replaces the list and drops VLANs 10 and 20.",
    ],
    answer: 3,
    explain:
      "`switchport trunk allowed vlan 30` overwrites the list, which would cut off VLANs 10 and 20. The diagnosis is right but the command is not, so verify AI output against the running config before applying it.",
  }),
  single({
    section: "d5-5-1",
    prompt: "Refer to the exhibit. How should the engineer evaluate the AI assistant's recommendation?",
    exhibit: `DSW2#show spanning-tree vlan 10 | begin Interface
Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/1             Root FWD 4         128.1    P2p
Gi1/0/2             Altn BLK 4         128.2    P2p

AI assistant: "Gi1/0/2 is blocking traffic for VLAN 10. To restore full
bandwidth, run: no spanning-tree vlan 10"`,
    lang: "ios",
    options: [
      "Apply it; an alternate port in the BLK state indicates a fault that must be cleared.",
      "Reject it; Gi1/0/2 is a normal alternate port, and disabling STP for VLAN 10 risks a Layer 2 loop.",
      "Apply it only on the root bridge, where disabling STP is always safe.",
      "Reject it and shut down Gi1/0/1 instead so that Gi1/0/2 can forward.",
    ],
    answer: 1,
    explain:
      "An alternate port discarding on a redundant link is STP working correctly. Turning STP off for the VLAN removes loop prevention and can cause a broadcast storm. Use EtherChannel to get the bandwidth of both links.",
  }),

  // ---------- 5.2 Prompts ----------
  single({
    section: "d5-5-2",
    prompt: "Refer to the exhibit. Which prompt is the best one to send to a generative AI system to troubleshoot an interface problem?",
    exhibit: `Prompt A: Why is my network slow? Fix it.

Prompt B: You are a network engineer. Here is the full running-config of
EDGE1, including the enable secret and SNMP community, so you have
everything. Tell me what is wrong.

Prompt C: You are a senior Cisco IOS XE engineer. Platform: Catalyst 9300,
release 17.9. Using only the masked show interfaces and show logging output
below, identify the most likely cause of input errors on Gi1/0/12. Do not
suggest changes to other interfaces. Return the cause, the evidence lines
you used, and one recommended command.

Prompt D: Act as an expert. Write a complete configuration for a new
campus network using best practices.`,
    lang: "text",
    options: ["Prompt A", "Prompt B", "Prompt C", "Prompt D"],
    answer: 2,
    explain:
      "Prompt C has a persona, platform and release, evidence, a clear scope and a defined output, and its data is masked. B leaks secrets, while A and D are too vague to give a checkable answer.",
  }),
  single({
    section: "d5-5-2",
    prompt:
      "An engineer wants help with an ACL and plans to paste a router's running configuration into a public generative AI service. Company policy classifies device configurations as confidential. What should the engineer do first?",
    options: [
      "Paste the full configuration so the AI has complete context.",
      "Ask the AI service, in the prompt, to keep the data confidential.",
      "Remove only the hostname, then paste the rest of the configuration.",
      "Follow the classification policy: use an approved AI service, or remove and mask secrets, keys and addresses first.",
    ],
    answer: 3,
    explain:
      "Data classification decides what may leave the company. Secrets, community strings, keys and identifying addresses must be removed or masked, or an approved internal service used. A request inside the prompt does not protect the data.",
  }),
  single({
    section: "d5-5-2",
    prompt:
      "A Python script will parse an AI system's answer about errors on every interface and store the results in a database. Which prompt instruction best supports this?",
    options: [
      "Return only a JSON array of objects with the keys interface, input_errors and likely_cause.",
      "Explain your reasoning in detail, using headings and bullet points.",
      "Answer in a friendly tone, as if you were talking to a junior engineer.",
      "Summarize the findings in one paragraph of plain text.",
    ],
    answer: 0,
    explain:
      "A script needs a predictable, machine-readable output format. JSON with named fields can be parsed directly, while prose or Markdown would need fragile text parsing.",
  }),
  dnd({
    section: "d5-5-2",
    prompt: "Drag each prompt fragment onto the prompt component it represents.",
    pairs: [
      ["Persona", "You are a senior network engineer for Catalyst 9300 switches."],
      ["Instructions", "Using only the output below, find why Gi1/0/3 is err-disabled."],
      ["Output format", "Return JSON with the keys interface, cause and fix."],
      ["Data classification", "Internal data: passwords and public IP addresses are masked."],
    ],
    explain:
      "The persona sets the expertise and viewpoint, and the instructions give the task, evidence and scope. The output format defines the shape of the answer, and data classification states how sensitive the input is and what was masked.",
  }),

  // ---------- 5.3 Management approaches ----------
  dnd({
    section: "d5-5-3",
    prompt: "Drag each scenario onto the network management approach it describes.",
    pairs: [
      ["Device-based", "An engineer connects to each switch over SSH and types CLI commands"],
      ["Cloud-based", "Branch devices are managed from a vendor-hosted dashboard over the Internet"],
      ["Controller-based", "An on-premises controller such as Catalyst Center pushes policy to campus devices"],
      ["Automation-based", "An Ansible playbook pushes the same change to 200 routers"],
      ["Infrastructure as code", "Desired configs live in Git, are peer-reviewed, and a pipeline applies them"],
    ],
    explain:
      "Device-based means box by box. Cloud-based uses a vendor-hosted dashboard (for example Meraki), and controller-based uses a central controller with southbound APIs. Automation-based runs scripts or playbooks, and infrastructure as code adds version control, review and pipelines.",
  }),
  single({
    section: "d5-5-3",
    prompt: "Which characteristic is specific to an infrastructure as code approach to network management?",
    options: [
      "Each device is configured individually through its own CLI or web GUI.",
      "The desired network state is stored as version-controlled files that are reviewed and applied automatically.",
      "A vendor cloud dashboard stores the configuration, and no local copy is kept.",
      "SNMP traps are used to push configuration changes to devices.",
    ],
    answer: 1,
    explain:
      "IaC treats the network definition like software: declared in files, kept in version control, peer-reviewed and deployed by tooling, which also makes drift visible. Traps are notifications from devices and do not configure anything.",
  }),
  multi({
    section: "d5-5-3",
    prompt: "Which two statements describe controller-based network management? (Choose two.)",
    options: [
      "Every device must still be configured one at a time through its CLI.",
      "The controller configures devices through southbound interfaces such as NETCONF or SSH.",
      "All managed devices must be hosted in a public cloud.",
      "Applications and scripts can request changes through the controller's northbound API.",
      "The controller removes the need for an operating system on the managed devices.",
    ],
    answer: [1, 3],
    explain:
      "A controller is a central point of policy: it talks down to devices through southbound protocols and up to apps through a northbound API. The devices still run their own OS and can sit on premises.",
  }),

  // ---------- 5.4 SNMP ----------
  multi({
    section: "d5-5-4",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show running-config | include snmp-server
snmp-server community Publ1cRO RO 10
snmp-server group NMS-GRP v3 priv
snmp-server user nmsuser NMS-GRP v3 auth sha Auth#Pass1 priv aes 128 Priv#Pass1
snmp-server host 192.0.2.50 version 3 priv nmsuser
snmp-server enable traps`,
    lang: "ios",
    options: [
      "The SNMPv3 user can only send traps and cannot be polled.",
      "Traps are sent to 192.0.2.50 on UDP 161.",
      "The community Publ1cRO allows read-only SNMPv1/v2c access and is sent in clear text.",
      "With priv, SNMPv3 sends the community string encrypted.",
      "nmsuser uses the authPriv level: SHA authentication and AES encryption.",
    ],
    answer: [2, 4],
    explain:
      "v1/v2c communities are clear-text passwords, here read-only and limited by ACL 10. `v3 priv` with `auth sha` and `priv aes` is authPriv. SNMPv3 uses users instead of communities, and notifications go to UDP 162.",
  }),
  single({
    section: "d5-5-4",
    prompt: "Which statement describes an SNMP inform message?",
    options: [
      "A request from the manager to read a value from the agent's MIB.",
      "A request from the manager to change a value on the agent.",
      "An unacknowledged notification sent from the agent to the manager.",
      "A notification from the agent that the manager acknowledges, so the agent can resend it if it is lost.",
    ],
    answer: 3,
    explain:
      "Traps and informs are both agent-initiated notifications, but only informs are acknowledged and retransmitted. Get reads a value and Set changes one.",
  }),
  single({
    section: "d5-5-4",
    prompt:
      "A firewall sits between the NMS at 192.0.2.50 and the routers. The NMS polls the routers and also receives traps from them. Which firewall rules are needed?",
    options: [
      "UDP 161 from the NMS to the routers, and UDP 162 from the routers to the NMS",
      "UDP 162 from the NMS to the routers, and UDP 161 from the routers to the NMS",
      "TCP 161 in both directions",
      "UDP 514 from the routers to the NMS only",
    ],
    answer: 0,
    explain:
      "Agents listen on UDP 161 for Get/Set from the manager, and the manager listens on UDP 162 for traps and informs. UDP 514 is syslog.",
  }),
  single({
    section: "d5-5-4",
    prompt: "Refer to the exhibit. Which statement describes what happened?",
    exhibit: `$ snmpget -v3 -l authPriv -u nmsuser -a SHA -A '********' -x AES -X '********' 192.0.2.1 1.3.6.1.2.1.1.5.0
SNMPv2-MIB::sysName.0 = STRING: R1.example.com`,
    lang: "text",
    options: [
      "The router sent a trap containing its hostname to the manager.",
      "The manager changed the router's hostname to R1.example.com with a Set.",
      "The manager sent a Get for OID 1.3.6.1.2.1.1.5.0 (sysName), and the agent on 192.0.2.1 returned its value.",
      "The manager downloaded the router's MIB file over SNMPv2c.",
    ],
    answer: 2,
    explain:
      "snmpget is a manager-side Get for one OID. The OID identifies a MIB object, and the agent replies with its value. The session used SNMPv3 authPriv; the SNMPv2-MIB label is just the name of the MIB module.",
  }),

  // ---------- 5.5 Ansible ----------
  single({
    section: "d5-5-5",
    prompt: "Refer to the exhibit. What does `register: ver` do?",
    exhibit: `---
- name: Collect versions
  hosts: routers
  gather_facts: false
  tasks:
    - name: Run show version
      cisco.ios.ios_command:
        commands:
          - show version
      register: ver

    - name: Print the output
      ansible.builtin.debug:
        var: ver.stdout_lines`,
    lang: "yaml",
    options: [
      "It adds the routers to the Ansible inventory under the group name ver.",
      "It saves the task's result, including the command output, in a variable named ver for later tasks.",
      "It writes the show version output into each router's running configuration.",
      "It records the change in each router's configuration archive.",
    ],
    answer: 1,
    explain:
      "`register` stores a task's return data in a variable, which the debug task then prints. `ios_command` runs exec-mode commands and does not change the configuration.",
  }),
  multi({
    section: "d5-5-5",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `PLAY RECAP *********************************************************************
r1                         : ok=3    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
r2                         : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
r3                         : ok=0    changed=0    unreachable=1    failed=0    skipped=0    rescued=0    ignored=0`,
    lang: "text",
    options: [
      "r2 failed all three tasks.",
      "One task changed r1's configuration.",
      "r3's tasks failed because of a playbook syntax error.",
      "Ansible could not connect to r3, so no tasks ran on it.",
      "r2 changed three settings.",
    ],
    answer: [1, 3],
    explain:
      "changed=1 means one task modified r1. r2 ran three tasks with no change needed (already compliant). unreachable=1 means the SSH connection to r3 failed, which differs from a task failure.",
  }),
  single({
    section: "d5-5-5",
    prompt:
      "Refer to the exhibit. Playbooks that use cisco.ios modules against this inventory fail because Ansible tries to run Python on the routers. Which variable should be added under `vars`?",
    exhibit: `all:
  children:
    routers:
      hosts:
        r1:
          ansible_host: 192.0.2.11
        r2:
          ansible_host: 192.0.2.12
      vars:
        ansible_network_os: cisco.ios.ios
        ansible_user: automation
        ansible_password: "{{ vault_router_password }}"`,
    lang: "yaml",
    options: [
      "`ansible_python_interpreter: /usr/bin/python3`",
      "`ansible_become: false`",
      "`ansible_port: 161`",
      "`ansible_connection: ansible.netcommon.network_cli`",
    ],
    answer: 3,
    explain:
      "Network devices cannot run Python, so Ansible must use the `network_cli` connection plugin, which sends CLI commands over SSH from the control node. The default `ssh` connection expects to run modules on the target.",
  }),
  single({
    section: "d5-5-5",
    prompt: "Refer to the exhibit. The task fails on every router. What should the engineer change?",
    exhibit: `- name: Send logs to the syslog server
  hosts: routers
  gather_facts: false
  tasks:
    - name: Add logging host
      cisco.ios.ios_command:
        commands:
          - logging host 192.0.2.50`,
    lang: "yaml",
    options: [
      "Use cisco.ios.ios_config with lines so the command is entered in global configuration mode.",
      "Add register: result to the task.",
      "Set gather_facts to true so Ansible can find configuration mode.",
      "Run the playbook over an SNMP connection instead of SSH.",
    ],
    answer: 0,
    explain:
      "`ios_command` runs exec-mode commands such as show commands and does not enter configuration mode. Configuration lines belong in `ios_config` (or a resource module), which is also idempotent and reports changed only when it modifies the device.",
  }),
  multi({
    section: "d5-5-5",
    prompt: "Which two statements about Ansible for network automation are true? (Choose two.)",
    options: [
      "Ansible connects to IOS devices over SSH without installing an agent on them.",
      "Ansible requires an agent installed on each router.",
      "A playbook contains plays, and each play maps hosts to tasks that call modules.",
      "The inventory file contains the list of tasks to run.",
      "cisco.ios.ios_config is read-only and cannot change a device.",
    ],
    answer: [0, 2],
    explain:
      "Ansible is agentless and pushes from a control node over SSH. The inventory lists hosts and groups, while playbooks (YAML) hold plays of tasks, each calling one module. `ios_config` changes configuration and `ios_command` runs exec commands.",
  }),

  // ---------- 5.6 Syslog ----------
  single({
    section: "d5-5-6",
    prompt: "Refer to the exhibit. Which statement correctly interprets this message?",
    exhibit: `*Dec 21 10:15:22.413: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0/1, changed state to down`,
    lang: "ios",
    options: [
      "Severity 5 is the most severe level, so immediate action is required.",
      "LINEPROTO is the facility, 5 is the severity (notifications), and UPDOWN is the mnemonic.",
      "LINEPROTO is the severity, 5 is the facility, and UPDOWN is the hostname.",
      "The message has severity 5 (errors) and is sent only to the console.",
    ],
    answer: 1,
    explain:
      "IOS messages follow %FACILITY-SEVERITY-MNEMONIC. Severity 5 is notifications. Lower numbers are more severe, with 0 emergencies the worst and 3 errors.",
  }),
  single({
    section: "d5-5-6",
    prompt: "Refer to the exhibit. Which message does R1 send to the syslog server 192.0.2.50?",
    exhibit: `R1#show running-config | include logging
logging host 192.0.2.50
logging trap warnings
logging facility local7`,
    lang: "ios",
    options: [
      "`%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0/1, changed state to down`",
      "`%SYS-5-CONFIG_I: Configured from console by netadmin on vty0 (10.10.99.40)`",
      "`%LINK-3-UPDOWN: Interface GigabitEthernet0/0/1, changed state to down`",
      "`%SYS-6-LOGGINGHOST_STARTSTOP: Logging to host 192.0.2.50 port 514 started - CLI initiated`",
    ],
    answer: 2,
    explain:
      "`logging trap warnings` sends severity 4 and everything more severe (0–4) to the server, so only the level 3 message qualifies. `logging facility local7` sets the facility tag the server uses for sorting, not a severity.",
  }),
  multi({
    section: "d5-5-6",
    prompt: "Which two statements about syslog on Cisco IOS are true? (Choose two.)",
    options: [
      "Level 0 (emergencies) is the most severe level.",
      "Level 0 is debugging, the least severe level.",
      "logging facility local7 sets the minimum severity sent to the server to 7.",
      "terminal monitor displays log messages in the current SSH or Telnet session.",
      "logging trap informational stops level 3 messages from reaching the server.",
    ],
    answer: [0, 3],
    explain:
      "Severities run from 0 emergencies (worst) to 7 debugging, and a configured level includes everything more severe. Logs are shown on vty sessions only after `terminal monitor`, and the facility is a category, not a level.",
  }),
  dnd({
    section: "d5-5-6",
    prompt: "Drag each syslog keyword onto its severity level.",
    pairs: [
      ["1", "alerts"],
      ["2", "critical"],
      ["3", "errors"],
      ["4", "warnings"],
      ["5", "notifications"],
      ["6", "informational"],
    ],
    extra: ["debugging"],
    code: true,
    explain:
      "The full scale is 0 emergencies, 1 alerts, 2 critical, 3 errors, 4 warnings, 5 notifications, 6 informational, 7 debugging. Debugging (7) has no box here.",
  }),
];

export default questions;
