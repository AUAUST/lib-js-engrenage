import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { resolveEntriesCheck } from "#tools/github/operations/resolveEntriesCheck.ts";

async function resolveCheck(engines: string, preset = "library") {
  const project = createTemporaryProject({
    "engrenage.config.ts": `export default {
      preset: "${preset}",
      runtime: { node: 24 },
      src: {
        exports: {
          ".": "src/index.ts",
          "./math": "src/math/index.ts",
          "./dom": "src/dom/index.ts",
        },
      },
      environments: {
        dom: {
          preset: "src",
          dirs: ["src/dom"],
          execution: { globals: "browser", syntax: "2026-04" },
        },
      },
    };\n`,
    "package.json": JSON.stringify({
      name: "@scope/lib",
      type: "module",
      engines: { node: engines },
    }),
    "src/index.ts": "export {};\n",
    "src/math/index.ts": "export {};\n",
    "src/dom/index.ts": "export {};\n",
  });

  return resolveEntriesCheck(await loadConfig(project.root));
}

describe("resolveEntriesCheck", () => {
  test("lists the entries outside browser environments with the lowest Node the range accepts", async () => {
    expect(await resolveCheck("^22.12 || >=24")).toEqual({
      node: "22.12.0",
      entries: ["@scope/lib", "@scope/lib/math"],
    });
  });

  test("checks nothing when the minimum is the development Node", async () => {
    expect(await resolveCheck(">=24")).toBeUndefined();
  });

  test("checks nothing in an unpublished project", async () => {
    expect(await resolveCheck(">=22", "app")).toBeUndefined();
  });
});
