import { expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { syncAgents } from "@auaust/engrenage/metalbrain";

import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGit } from "#tests/helpers/runGit.ts";

test("writes the directory description an extension contributes as given", async () => {
  const text = "# Design\n\nUse the tokens.";

  const description = {
    name: "design/tokens",
    paths: ["design/**"],
    text,
  };

  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      "engrenage.config.ts": `export default {
      agents: { preferred: ["claude"] },
      extensions: [{ name: "fixture", contributes: { "agents.rules": [{ name: "design", load: async () => async () => [${JSON.stringify(description)}] }] } }],
    };`,
    }),
  );

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await syncAgents(config);

  await expect(
    config.context.filesystem.read(".claude/rules/design/tokens.md"),
  ).resolves.toBe(`---\npaths:\n  - design/**\n---\n\n${text}\n`);
});

test(
  "the program fills an agent file with the package's own text and checks it",
  { timeout: measuredTimeout({ secondsAlone: 5 }) },
  () => {
    const rule = ".claude/rules/debt.md";

    const project = hostMetalbrain(
      createTemporaryProject({
        "package.json": '{"type":"module"}',
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
        "src/index.ts": "",
        [rule]: "<!-- @reference @auaust/metalbrain/rules/debt.md -->\n<!-- @end -->\n",
      }),
    );

    runGit(project.root, "init", "--quiet");

    function sync(...args: string[]) {
      return runExecutable(project.root, [
        "engrenage",
        "sync",
        "agents",
        ...args,
      ]);
    }

    const outdated = sync("--check");

    expect(outdated.status, outdated.output).toBe(1);
    expect(outdated.output).toContain(rule);

    const written = sync();

    expect(written.status, written.output).toBe(0);
    expect(project.read(rule)).toContain("# Debt markers");

    const checked = sync("--check");

    expect(checked.status, checked.output).toBe(0);
  },
);
