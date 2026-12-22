import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { describe, expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const run = promisify(execFile);

async function listLoaded(source: string): Promise<string> {
  const project = createTemporaryProject({
    "loading.mjs": String.raw`import { registerHooks } from "node:module";

const loaded = [];

registerHooks({
  load(url, context, nextLoad) {
    loaded.push(url);

    return nextLoad(url, context);
  },
});

${source}

process.stderr.write(loaded.join("\n"));
`,
  });

  const {
    stderr,
  } = await run(process.execPath, [project.resolve("loading.mjs")]);

  return stderr;
}

function importOf(specifier: string): string {
  return `await import(${JSON.stringify(import.meta.resolve(specifier))})`;
}

describe("module loading", { timeout: binaryTimeout }, () => {
  test("the core loads no reporter, printer, scenario, detector nor discovery", async () => {
    const loaded = await listLoaded(`${importOf("#nexus/cli")};`);

    expect(loaded).toContain("/nexus/cli/operations/runProgram.ts");
    expect(loaded).toContain("/nexus/entries/index.ts");

    expect(loaded).not.toMatch(
      /std-env|\/nexus\/(?:reports|scenarios|discovery|program-extensions|defaults)\//,
    );
  });

  test("a run for the agent scenario loads neither the rich nor the JSON printer", async () => {
    const loaded = await listLoaded(`const { command, program } = ${importOf("#nexus/cli")};
const { runProgram } = ${importOf("#nexus/defaults")};

await runProgram(
  program({ root: command({ name: "cli", action: () => Promise.resolve(() => {}) }) }),
  { argv: ["node", "cli", "--output", "agent"] },
);`);

    expect(loaded).toContain("/nexus/reports/operations/densePrinter.ts");
    expect(loaded).not.toMatch(/createRichPrinter|jsonPrinter/);
  });

  test("running a command loads neither extension's engine", async () => {
    const loaded = await listLoaded(`const { command, defaultExtensions, program, runProgram, version } = ${importOf("#nexus/defaults")};

await runProgram(
  program({ root: command({ name: "cli", subcommands: [command({ name: "leaf", action: () => Promise.resolve(() => {}) })] }) }),
  { argv: ["node", "cli", "leaf"], extensions: [...defaultExtensions, version("1.2.3")] },
);`);

    expect(loaded).toContain("/program-extensions/help/operations/help.ts");

    expect(loaded).not.toMatch(
      /print(?:Path|Reached)?Help|describeHelp|helpEntry|loadHelpFacts/,
    );
  });
});
