import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import yaml from "highlight.js/lib/languages/yaml";
import json from "highlight.js/lib/languages/json";
import bash from "highlight.js/lib/languages/bash";
import type { LanguageFn } from "highlight.js";

/** Cisco IOS / IOS XE: prompts, comments, interface names, addresses, states and config keywords. */
const ios: LanguageFn = () => ({
  name: "Cisco IOS",
  case_insensitive: false,
  contains: [
    { scope: "comment", begin: /^\s*!.*$/m },
    { scope: "meta", begin: /^[A-Za-z][\w.-]*(\([\w-]+\))?[#>]/m },
    { scope: "symbol", begin: /%[A-Z0-9_]+-\d-[A-Z0-9_]+/ },
    {
      scope: "title",
      begin:
        /\b(?:GigabitEthernet|FastEthernet|TenGigabitEthernet|TwentyFiveGigE|FortyGigabitEthernet|Ethernet|Serial|Loopback|Port-channel|Tunnel|Vlan|Gi|Fa|Te|Twe|Po|Lo|Se|Tu)\d+(?:\/\d+)*(?:\.\d+)?\b/,
    },
    { scope: "number", begin: /\b(?:[0-9a-f]{1,4}:){2,7}[0-9a-f:]*(?:\/\d{1,3})?|\b(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?\b/ },
    { scope: "number", begin: /\b[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}\b/ },
    { scope: "ok", begin: /\b(?:up|connected|FULL|forwarding|FWD|Active|Master|Root|Desg|permit|P)\b(?=[\s,/)]|$)/ },
    { scope: "bad", begin: /\b(?:down|notconnect|err-disabled|administratively|BLK|blocking|deny|suspended|Init|inconsistent)\b/ },
    {
      scope: "keyword",
      begin:
        /^\s*(?:no\s+)?(?:interface|router|hostname|ip|ipv6|switchport|spanning-tree|vlan|name|description|shutdown|channel-group|access-list|permit|deny|network|passive-interface|router-id|default-information|standby|vrrp|username|enable|line|login|transport|password|crypto|aaa|tacacs|radius|server|address|key|logging|snmp-server|service|power|storm-control|ospfv3|encapsulation|duplex|speed|mtu|lldp|cdp|boot|copy|default-router|dns-server|lease|exec-timeout|access-class|match|class|end|exit)\b/m,
    },
  ],
});

hljs.registerLanguage("python", python);
hljs.registerLanguage("yaml", yaml);
hljs.registerLanguage("json", json);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("ios", ios);

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function highlight(code: string, lang: string): string {
  if (lang && hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value;
  return escape(code);
}

export const LANG_LABEL: Record<string, string> = {
  python: "Python",
  yaml: "YAML",
  json: "JSON",
  bash: "Shell",
  ios: "Cisco IOS",
  text: "Diagram",
};
