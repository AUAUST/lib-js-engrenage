import { spawn } from "node:child_process";
import { join } from "node:path";

import { describe, expect, onTestFinished, test, vi } from "vitest";

import { split } from "@auaust/toolkit/string";

import { createLiveProject } from "#tests/helpers/createLiveProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";

const waiting = { timeout: 30_000, interval: 100 };

function renderConfig(reader: string, name = "unit"): string {
  return `import { writeFileSync } from "node:fs";

import { defineVitestConfig } from "@auaust/engrenage/vitest";

const read = ${reader};

export default defineVitestConfig.at(import.meta.url)({}, async (config) => {
  const live = await read(config);

  if (process.env.EARLY_NAME !== undefined && live.includes("first")) {
    writeFileSync("package.json", JSON.stringify({ name: process.env.EARLY_NAME, type: "module" }));
  }

  return { test: { name: "${name}", include: ["src/**/*.test.ts"], provide: { live } } };
});
`;
}

describe.each([
  {
    name: "a single project",
    render: (reader: string) => {
      return { "app/vitest.config.ts": renderConfig(reader) };
    },
  },
  {
    name: "listed projects",
    render: (reader: string) => {
      return {
        "app/vitest.config.ts": 'export default { test: { projects: ["./vitest.unit.config.ts", "./vitest.other.config.ts"] } };\n',
        "app/vitest.unit.config.ts": renderConfig(reader),
        "app/vitest.other.config.ts": renderConfig(reader, "other"),
      };
    },
  },
])("the watcher of $name", ({ render }) => {
  function startWatcher(environment: Record<string, string> = {}) {
    const { resolve, initial, edits } = createLiveProject((reader) => {
      return {
        ...render(reader),
        "app/src/live.test.ts": `import { inject, test } from "vitest";

test("reads", () => {
  console.log(\`live: \${inject("live")}.\`);
});
`,
      };
    });

    linkSourcePackage(resolve("app/node_modules/@auaust/engrenage"));
    linkPackage("vitest", resolve("app/node_modules/vitest"));
    linkPackage("vite", resolve("app/node_modules/vite"));

    const { VITEST: _, ...env } = process.env;

    const watcher = spawn(
      process.execPath,
      [
        join(resolve("app/node_modules/vitest"), "vitest.mjs"),
        "watch",
        "--silent=false",
        "--configLoader",
        "native",
      ],
      {
        cwd: resolve("app"),
        env: { ...env, ...environment },
      },
    );

    onTestFinished(() => {
      watcher.kill();
    });

    let output = "";
    let starts = 0;

    watcher.stdout.on("data", (chunk) => {
      output += String(chunk);
    });

    watcher.stderr.on("data", (chunk) => {
      output += String(chunk);
    });

    async function waitForRun(live: string): Promise<void> {
      await vi.waitFor(() => {
        expect(output).toContain(`live: ${live}.`);
        expect(output).toMatch(/Waiting for file changes[^]*$/u);
      }, waiting);

      starts += split(output, "Waiting for file changes").length - 1;
      output = "";
    }

    return {
      initial,
      edits,
      waitForRun,
      countStarts: () => starts,
    };
  }

  test("reruns once with each edited file its config read", async () => {
    const { initial, edits, waitForRun, countStarts } = startWatcher();

    await waitForRun(initial);

    for (const { apply, expected } of edits) {
      apply();

      await waitForRun(expected);
    }

    expect(countStarts()).toBe(1 + edits.length);
  }, 120_000);

  test("reruns with a file edited before it runs", async () => {
    const { waitForRun } = startWatcher({ EARLY_NAME: "second" });

    await waitForRun("public second one");
  }, 120_000);
});
