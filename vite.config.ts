import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import pwaBuild from "./scripts/build-worker.mjs";

type License = {
  name: string;
  version?: string;
  identifier?: string;
  text?: string;
  repository?: string;
};
const read = (path: string) => readFileSync(path, "utf8");
const github = (repository: string | { url: string }) => {
  const url = (typeof repository === "string" ? repository : repository.url)
    .replace(/^git\+/, "")
    .replace(/^git:\/\//, "https://")
    .replace(/\.git$/, "");
  return url.startsWith("https://") ? url : `https://github.com/${url}`;
};
const licenses: Plugin = {
  name: "licenses",
  applyToEnvironment: (environment) => environment.name === "client",
  configEnvironment(name) {
    if (name === "client") return { build: { license: { fileName: "licenses/packages.json" } } };
  },
  generateBundle: {
    order: "post",
    handler(_options, bundle) {
      const asset = bundle["licenses/packages.json"] as { source: string };
      const packages = JSON.parse(read("package-lock.json")).packages;
      const entries: License[] = JSON.parse(String(asset.source)).map((entry: License) => {
        const directory = Object.keys(packages).find(
          (path) =>
            path.endsWith(`node_modules/${entry.name}`) && packages[path].version === entry.version,
        );
        const { repository } = JSON.parse(read(`${directory}/package.json`));
        return {
          ...entry,
          identifier: entry.identifier ?? (entry.name === "@solidjs/start" ? "MIT" : undefined),
          repository: github(repository),
        };
      });
      entries.unshift({
        name: "Bragi",
        version: JSON.parse(read("package.json")).version,
        identifier: "MPL-2.0",
        text: read("LICENSE"),
        repository: "https://github.com/progamesigner/bragi",
      });
      const missing = entries.find((entry) => !entry.text?.trim());
      if (missing) throw new Error(`Missing license text: ${missing.name}@${missing.version}`);
      asset.source = JSON.stringify(entries);
    },
  },
};

export default defineConfig(({ mode }) => ({
  plugins: mode === "test" ? [] : [solidStart({ ssr: false }), pwaBuild(), licenses, nitro()],
  resolve:
    mode === "test"
      ? {
          alias: [
            {
              find: "server-only",
              replacement: fileURLToPath(new URL("./test/server-only.ts", import.meta.url)),
            },
            { find: "~", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
            // Node would load Solid's server build, whose stores and effects are inert; the client
            // stores are tested with the build browsers run.
            {
              find: /^solid-js$/,
              replacement: fileURLToPath(
                new URL("./node_modules/solid-js/dist/solid.js", import.meta.url),
              ),
            },
            {
              find: /^solid-js\/store$/,
              replacement: fileURLToPath(
                new URL("./node_modules/solid-js/store/dist/store.js", import.meta.url),
              ),
            },
          ],
        }
      : // Vite dev externalizes installed packages before SolidStart can replace this marker.
        { noExternal: ["server-only"] },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
}));
