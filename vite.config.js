import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const dir = import.meta.dirname;
const input = { home: resolve(dir, "index.html"), projects: resolve(dir, "projects.html"), about: resolve(dir, "about.html") };
for (const f of readdirSync(resolve(dir, "projects"))) input[`p-${f.replace(".html", "")}`] = resolve(dir, "projects", f);

export default defineConfig({ base: "./", build: { rollupOptions: { input } } });
