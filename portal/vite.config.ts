import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { ALL_FILES, buildStudyData } from "./src/content/parse.ts";
import { bankMeta } from "./src/data/papers/index.ts";

const NOTES_DIR = path.resolve(import.meta.dirname, "..");
const STUDY_ID = "virtual:study-data";
const META_ID = "virtual:papers-meta";

function studyNotes(): Plugin {
  const files = ALL_FILES.map((f) => path.join(NOTES_DIR, f));
  return {
    name: "study-notes",
    resolveId(id) {
      return id === STUDY_ID || id === META_ID ? "\0" + id : undefined;
    },
    load(id) {
      if (id === "\0" + META_ID) return `export default ${JSON.stringify(bankMeta())};`;
      if (id !== "\0" + STUDY_ID) return undefined;
      files.forEach((f) => this.addWatchFile(f));
      const data = buildStudyData((f) => fs.readFileSync(path.join(NOTES_DIR, f), "utf8"));
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});`;
    },
    configureServer(server) {
      server.watcher.add(files);
      server.watcher.on("change", (file) => {
        if (!files.includes(file)) return;
        const mod = server.moduleGraph.getModuleById("\0" + STUDY_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      });
    },
  };
}

export default defineConfig({
  plugins: [studyNotes(), react(), tailwindcss()],
  base: "./",
  build: {
    // the notes are embedded as JSON, so one large chunk is expected for an offline study app
    chunkSizeWarningLimit: 1400,
  },
});
