import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { listFileReaders } from "#workflows/gate/operations/listFileReaders.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

async function loadStatements(
  statements: Readonly<Record<string, { glob: string; readBy: string[] }>>,
) {
  const { project } = await createGateRepository();

  const files = map(entries(statements), ([name, { glob, readBy }]) => {
    return `${JSON.stringify(name)}: { readBy: ${JSON.stringify(readBy)}, locate: () => ({ globs: [${JSON.stringify(glob)}] }) }`;
  });

  project.write(
    "engrenage.config.ts",
    `export default {
  git: { local: { files: ["local.md", "generated.txt"] } },
  agents: { gate: { commands: ["echo run"] } },
  generators: { text: { command: "true", inputs: ["input.txt"], outputs: ["generated.txt"] } },
  extensions: [{ name: "fixture", owns: { files: { ${join(files, ", ")} } } }],
};
`,
  );

  loadConfig.refresh(project.root);

  return { project, config: await loadConfig(project.root) };
}

describe("readBy", { timeout: measuredTimeout({ secondsAlone: 4 }) }, () => {
  test("adds statements up, leaving every step to unstated files and inactive readers", async () => {
    const { project, config } = await loadStatements({
      docs: { glob: "docs/**", readBy: ["prettier"] },
      guides: { glob: "docs/guides/**", readBy: ["echo run"] },
      unread: { glob: "unread/**", readBy: [] },
      python: { glob: "python/**", readBy: ["pytest"] },
    });

    project.write("local.md", "# Local\n");

    const readers = await listFileReaders(config, [
      "docs/a.md",
      "docs/guides/a.md",
      "unread/a.md",
      "python/a.md",
      "src/index.ts",
      "local.md",
    ]);

    expect(readers).toEqual(
      new Map([
        ["docs/a.md", new Set(["prettier"])],
        ["docs/guides/a.md", new Set(["prettier", "echo run"])],
        ["unread/a.md", new Set()],
        ["local.md", new Set()],
      ]),
    );
  });

  test("leaves every step to a generated file Git ignores", async () => {
    const { project, config } = await loadStatements({});

    project.write(".gitignore", "node_modules\ngenerated.txt\n");
    project.write("generated.txt", "text\n");

    expect(await listFileReaders(config, ["generated.txt"])).toEqual(new Map());
  });

  test.for(["worktree", "all"] as const)(
    "fails the %s gate over an unknown step",
    async (mode) => {
      const { config } = await loadStatements({
        docs: { glob: "docs/**", readBy: ["prettier", "pretier"] },
      });

      await expect(runGate(config, { mode })).rejects.toThrow(
        'File resource "docs" of fixture, located at docs/**, is stated as read by no gate step: pretier',
      );
    },
  );
});
