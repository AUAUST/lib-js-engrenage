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
    readers,
    active = true,
  }: {
    body: string;
    readings?: Record<string, string>;
    readers?: Record<string, string>;
    active?: boolean;
  },
) {
  const entry = {
    kind: "skill",
    name: "guide",
    category: "fixture",
    ...(readings !== undefined && { readings }),
  };

  const rule = {
    kind: "rule",
    name: "terms",
    category: "fixture",
    ...(readers !== undefined && { readers }),
  };

  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": `export default {
      agents: { preferred: ["claude"] },
      ${active ? "" : "github: { planning: false },"}
      extensions: [{ name: "fixture", ${active ? "" : 'when: { config: "github.planning" },'} root: new URL("./${directory}/", import.meta.url), contributes: { "agents.instructions": ${JSON.stringify([entry, rule])} } }],
    };`,
    [`${directory}/package.json`]: JSON.stringify({
      name: "@fixtures/instructions",
      exports: {
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
        "./metalbrain/rules/*.md": "./metalbrain/rules/*.md",
      },
    }),
    [`${directory}/metalbrain/skills/guide.md`]: `---\ntitle: Guide\ndescription: Guides.\n---\n\n${body}\n`,
    [`${directory}/metalbrain/rules/terms.md`]: "---\ntitle: Terms\ndescription: Terms.\n---\n\nTerms.\n",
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

  test("accepts a link to a rule naming the entry among its readers", async () => {
    const body = "Read `.claude/rules/terms.md`.";

    await expect(check(owned, { body })).rejects.toThrow(
      /skills\/guide\.md: rules\/terms: linked/u,
    );

    await expect(
      check(owned, {
        body,
        readers: { "skills/guide": "condition" },
      }),
    ).resolves.toBeUndefined();
  });

  test.each(["skills/absent", "agents/worker"])(
    "fails on a rule naming %s, which holds no readings of its own, as a reader",
    async (reader) => {
      await expect(
        check(owned, {
          body: "Guide.",
          readers: { [reader]: "always" },
        }),
      ).rejects.toThrow(`rules/terms.md: ${reader}: a reader`);
    },
  );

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
