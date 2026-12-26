import { labs, sectionMatches, type Check } from "../src/data/labs.ts";
import { Device } from "../src/lib/ios.ts";

function passes(dev: Device, c: Check): boolean {
  if ("any" in c) return c.any.some((x) => passes(dev, x));
  if ("ran" in c) return dev.history.some((h) => c.ran.test(h.cmd));
  for (const [key, lines] of dev.sections) if (sectionMatches(key, c.in) && lines.some((l) => c.line.test(l))) return true;
  return false;
}

/** Replays every task hint against a fresh simulated device and fails if any task is left unticked. */
export function testLabs(log = console.log): boolean {
  let ok = true;
  for (const lab of labs) {
    const dev = new Device(lab.device, lab.shows);
    const out: string[] = [];
    for (const cmd of ["", "enable", "configure terminal"]) dev.run(cmd);
    for (const t of lab.tasks) {
      for (const raw of t.hint.split("\n")) {
        const line = raw.trim();
        if (/^(end|exit)$/.test(line) || /^(copy|show|write)\b/.test(line)) {
          if (line === "end" || line === "exit") dev.run("end");
          else out.push(dev.run(line));
          if (line !== "end" && line !== "exit") dev.run("configure terminal");
          continue;
        }
        const res = dev.run(line);
        if (/% (Invalid|Ambiguous|Incomplete)/.test(res)) {
          ok = false;
          log(`  ${lab.id}: "${line}" → ${res.split("\n").pop()}`);
        }
      }
    }
    const failed = lab.tasks.filter((t) => !t.checks.every((c) => passes(dev, c)));
    if (failed.length) {
      ok = false;
      log(`  ${lab.id}: ${failed.length} task(s) not satisfied by their own hints: ${failed.map((f) => `"${f.text}"`).join("; ")}`);
      log(dev.runningConfig().split("\n").map((l) => `      ${l}`).join("\n"));
    }
  }
  log(ok ? `Config labs: all ${labs.length} labs complete from their hints.` : "Config labs FAILED.");
  return ok;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(testLabs() ? 0 : 1);
