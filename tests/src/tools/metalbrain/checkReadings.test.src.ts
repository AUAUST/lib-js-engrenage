import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

async function check(
  directory: string,
  {
    body,
    readings,
    active = true,
  }: { body: string; readings?: Record<string, string>; active?: boolean },
) {
  const entry = {
    kind: "skill",
    name: "guide",
    category: "fixture",
    ...(readings !== undefined && { readings }),
  };

  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": `export default {
      agents: { preferred: ["claude"] },
      ${active ? "" : "github: { planning: false },"}
      extensions: [{ name: "fixture", ${active ? "" : 'when: { config: "github.planning" },'} root: new URL("./${directory}/", import.meta.url), contributes: { "agents.instructions": [${JSON.stringify(entry)}] } }],
    };`,
    [`${directory}/package.json`]: JSON.stringify({
      name: "@fixtures/instructions",
      exports: {
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
      },
    }),
    [`${directory}/metalbrain/skills/guide.md`]: `---\ntitle: Guide\ndescription: Guides.\n---\n\n${body}\n`,
    [`${directory}/metalbrain/skills/guide/steps.md`]: "Steps.\n",
  });

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  const [failure] = await runSync(config, { names: ["readings"] });

  if (failure !== undefined) {
    throw failure.error;
  }
}

const link = "<!-- @skill-file steps.md -->\n<!-- @end -->";

const steps = { "skills/guide/steps": "condition" };

const owned = "shared/instructions";

describe("checkReadings", () => {
  test("fails on a document a project's own entry links undeclared, naming both", async () => {
    await expect(check(owned, { body: link })).rejects.toThrow(
      /skills\/guide\.md: skills\/guide\/steps: linked/u,
    );
  });

  test("passes the same entry while its extension is inactive", async () => {
    await expect(
      check(owned, { body: link, active: false }),
    ).resolves.toBeUndefined();
  });

  test("passes the same entry in a dependency", async () => {
    await expect(
      check("node_modules/@fixtures/instructions", { body: link }),
    ).resolves.toBeUndefined();
  });

  test("accepts a declaration whose link sits in a conditional block the project drops", async () => {
    await expect(
      check(owned, {
        body: `<!-- @extension absent -->\n\n${link}\n\n<!-- @end -->`,
        readings: steps,
      }),
    ).resolves.toBeUndefined();
  });

  test("fails on a declared document nothing links and on an unknown rule", async () => {
    await expect(
      check(owned, {
        body: "Guide.",
        readings: { ...steps, "rules/absent": "always" },
      }),
    ).rejects.toThrow(
      /rules\/absent: a rule[^\n]*[\s\S]*skills\/guide\/steps: named/u,
    );
  });
});
