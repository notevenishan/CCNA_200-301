export const ipToInt = (ip: string) => ip.split(".").reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
export const intToIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
export const maskInt = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);
export const maskOf = (prefix: number) => intToIp(maskInt(prefix));
export const wildcardOf = (prefix: number) => intToIp(~maskInt(prefix) >>> 0);

export function parseIPv4(s: string): number | null {
  const m = s.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m || m.slice(1).some((o) => Number(o) > 255)) return null;
  return ipToInt(m.slice(1).join("."));
}

export function prefixOfMask(mask: string): number | null {
  const n = parseIPv4(mask);
  if (n === null) return null;
  const bits = n.toString(2).padStart(32, "0");
  return /^1*0*$/.test(bits) ? bits.indexOf("0") === -1 ? 32 : bits.indexOf("0") : null;
}

/** Accepts "/26", "26" or "255.255.255.192". */
export function parsePrefix(s: string): number | null {
  const t = s.trim().replace(/^\//, "");
  if (/^\d{1,2}$/.test(t) && Number(t) <= 32) return Number(t);
  return prefixOfMask(t);
}

export function usableHosts(prefix: number) {
  if (prefix === 32) return 1;
  if (prefix === 31) return 2;
  return 2 ** (32 - prefix) - 2;
}

export interface SubnetInfo {
  ip: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  first: string;
  last: string;
  hosts: number;
  block: number;
  octet: number;
}

export function subnetInfo(ip: string, prefix: number): SubnetInfo {
  const n = ipToInt(ip);
  const m = maskInt(prefix);
  const net = (n & m) >>> 0;
  const bc = (net | (~m >>> 0)) >>> 0;
  const p2p = prefix >= 31;
  const octet = prefix === 32 ? 4 : Math.floor(prefix / 8) + (prefix % 8 === 0 ? 0 : 1) || 1;
  const maskOctet = prefix % 8 === 0 ? 0 : (m >>> (8 * (4 - octet))) & 255;
  return {
    ip,
    prefix,
    mask: maskOf(prefix),
    wildcard: wildcardOf(prefix),
    network: intToIp(net),
    broadcast: intToIp(bc),
    first: intToIp(p2p ? net : net + 1),
    last: intToIp(p2p ? bc : bc - 1),
    hosts: usableHosts(prefix),
    block: maskOctet ? 256 - maskOctet : 1,
    octet,
  };
}

/** The block-size working, in words, for one address. */
export function working(info: SubnetInfo): string {
  if (info.prefix % 8 === 0) {
    return `/${info.prefix} ends on an octet boundary (mask ${info.mask}), so the network is the address with the host octets zeroed: ${info.network}, and the broadcast has them all set to 255: ${info.broadcast}.`;
  }
  const o = info.octet;
  const value = Number(info.ip.split(".")[o - 1]);
  const start = Math.floor(value / info.block) * info.block;
  const nth = ["first", "second", "third", "fourth"][o - 1];
  return `Mask ${info.mask}: the interesting octet is the ${nth} (${256 - info.block}). Block size = 256 − ${256 - info.block} = ${info.block}. ${value} falls in the block ${start}–${start + info.block - 1}, so the network is ${info.network} and the broadcast is ${info.broadcast}. Usable: ${info.first} – ${info.last} (${info.hosts.toLocaleString()} hosts = 2^${32 - info.prefix} − 2).`;
}

export function prefixForHosts(hosts: number) {
  for (let p = 30; p >= 1; p--) if (usableHosts(p) >= hosts) return p;
  return 1;
}

// ---------- IPv6 ----------

export function expandIPv6(s: string): string[] | null {
  const t = s.trim().toLowerCase().replace(/\/\d+$/, "");
  if (!/^[0-9a-f:]+$/.test(t) || (t.match(/::/g) ?? []).length > 1) return null;
  const [head, tail] = t.includes("::") ? t.split("::") : [t, null];
  const h = head ? head.split(":") : [];
  const tl = tail ? tail.split(":") : [];
  const fill = tail === null ? 0 : 8 - h.length - tl.length;
  const groups = [...h, ...Array(Math.max(0, fill)).fill("0"), ...tl];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  return groups.map((g) => g.padStart(4, "0"));
}

export function compressIPv6(groups: string[]): string {
  const g = groups.map((x) => x.replace(/^0+(?=.)/, ""));
  let best = [-1, 0];
  for (let i = 0; i < 8; ) {
    if (g[i] !== "0") {
      i++;
      continue;
    }
    let j = i;
    while (j < 8 && g[j] === "0") j++;
    if (j - i > best[1] && j - i > 1) best = [i, j - i];
    i = j;
  }
  if (best[0] < 0) return g.join(":");
  const left = g.slice(0, best[0]).join(":");
  const right = g.slice(best[0] + best[1]).join(":");
  return `${left}::${right}`;
}

export function parseMac(s: string): string[] | null {
  const hex = s.toLowerCase().replace(/[^0-9a-f]/g, "");
  if (hex.length !== 12 || !/^[0-9a-f:.\-\s]+$/i.test(s.trim())) return null;
  return hex.match(/../g)!;
}

/** Modified EUI-64: split the MAC, insert FFFE, flip the 7th bit of the first byte. */
export function eui64(mac: string[], prefix64: string) {
  const first = (parseInt(mac[0], 16) ^ 0x02).toString(16).padStart(2, "0");
  const bytes = [first, mac[1], mac[2], "ff", "fe", mac[3], mac[4], mac[5]];
  const iid = [0, 2, 4, 6].map((i) => bytes[i] + bytes[i + 1]);
  const pfx = expandIPv6(prefix64.replace(/\/\d+$/, "")) ?? expandIPv6("2001:db8::")!;
  const groups = [...pfx.slice(0, 4), ...iid];
  return {
    flipped: first,
    iid: iid.join(":"),
    address: compressIPv6(groups),
    steps: `MAC ${mac.join("")} → split ${mac.slice(0, 3).join("")} | ${mac.slice(3).join("")} → insert FFFE → ${mac.slice(0, 3).join("")}fffe${mac.slice(3).join("")} → flip bit 7 of ${mac[0]} (${parseInt(mac[0], 16).toString(2).padStart(8, "0")}) to ${first} (${parseInt(first, 16).toString(2).padStart(8, "0")}) → interface ID ${iid.join(":")}.`,
  };
}
