import { describe, expect, test } from "vitest";

import { join, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { fillBlocks } from "#tests/helpers/fillBlocks.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

function createProject(instructions: string, fragment = "", extensions = "[]") {
  return hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": `export default { agents: { preferred: ["claude"], instructionFiles: ["AGENTS.md"] }, extensions: ${extensions} };`,
      "fragment.md": fragment,
      "AGENTS.md": instructions,
    }),
  );
}

describe("reference directive", () => {
  test("syncs only the configured instruction files", async () => {
    const reference = "<!-- @reference ./fragment.md -->\n<!-- @end -->\n";

    const project = createProject(reference, "Shared.\n");

    project.write("OTHER.md", reference);

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["blocks"] });

    expect(config.context.filesystem.discard()).toEqual([
      {
        file: "AGENTS.md",
        status: "synced",
      },
    ]);
  });

  test("warns about an unresolvable reference and leaves its block untouched", async () => {
    const reporter = createTestReporter();

    const instructions = join(
      ["<!-- @reference ./missing.md -->", "kept text", "<!-- @end -->", ""],
      "\n",
    );

    const project = createProject(instructions);

    const config = await loadConfig(project.root, { reporter });

    expect(await fillBlocks(config, "AGENTS.md")).toBe(instructions);

    expect(reporter.warnings).toContain(
      `Cannot resolve reference "./missing.md" in ${project.resolve("AGENTS.md")}: its block is left untouched`,
    );
  });

  test("renders a filler directive inside the referenced fragment", async () => {
    const project = createProject(
      "<!-- @reference ./fragment.md -->\n<!-- @end -->\n",
      "# Shared\n\n<!-- @greeting reader -->\n<!-- @end -->\n\nAfter.\n",
      '[{ name: "fixture", contributes: { "agents.fillers": [{ name: "greeting", load: async () => (config, name) => `Hello ${name}.` }] } }]',
    );

    const content = await fillBlocks(
      await loadConfig(project.root),
      "AGENTS.md",
    );

    expect(content).toContain("# Shared\n\nHello reader.\n\nAfter.\n");
    expect(content).not.toContain("@greeting");
  });

  test("fails on an unknown directive, naming it", async () => {
    const project = createProject(
      "<!-- @reference ./fragment.md -->\n<!-- @end -->\n",
      "<!-- @unknown-table -->\n<!-- @end -->\n",
    );

    await expect(
      fillBlocks(await loadConfig(project.root), "AGENTS.md"),
    ).rejects.toThrow('Unknown directive in "<!-- @unknown-table -->"');
  });

  test("fails on a misspelled directive, naming the file and line", async () => {
    const project = createProject(
      "# Title\n\n<!-- @referenc x -->\n<!-- @end -->\n",
    );

    await expect(
      fillBlocks(await loadConfig(project.root), "AGENTS.md"),
    ).rejects.toThrow(
      'AGENTS.md: line 3: Unknown directive in "<!-- @referenc x -->"',
    );
  });
});

describe("without metalbrain's package", () => {
  const reference = "<!-- @reference @auaust/metalbrain/sections/backlog.md -->\n<!-- @end -->\n";

  async function syncAll(agentsFile: string, dependencies = {}) {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: dependencies,
      }),
      "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
      "src/index.ts": "",
      "AGENTS.md": agentsFile,
    });

    const failures = await runSync(
      await loadConfig(project.root, { reporter: createTestReporter() }),
    );

    return join(
      map(failures, ({ error }) => String(error)),
      "\n",
    );
  }

  test.each([
    [
      "undeclared",
      {},
      /declares no @auaust\/metalbrain in its package\.json: install it/,
    ],
    [
      "declared and not installed",
      { "@auaust/metalbrain": "*" },
      /declares @auaust\/metalbrain, which is not installed/,
    ],
  ])(
    "sync fails on a reference, the package %s",
    async (_, dependencies, message) => {
      await expect(syncAll(reference, dependencies)).rejects.toThrow(message);
    },
  );

  test("sync passes where no agent file holds a reference", async () => {
    expect(await syncAll("# Agents\n")).toBe("");
  });
});
