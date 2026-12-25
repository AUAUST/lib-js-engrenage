import { mkdirSync, symlinkSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { checkOwnProject } from "#tests/helpers/checkOwnProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const owned = "shared/instructions";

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

  const contributed = JSON.stringify({ instructions: [entry, rule] });

  const project = createTemporaryProject({
    ".config/metalbrain.mjs": `export default { preferred: ["claude"], extensions: ${active ? '["@fixtures/instructions"]' : "[]"} };`,
    [`${directory}/package.json`]: JSON.stringify({
      name: "@fixtures/instructions",
      type: "module",
      exports: {
        "./agents": "./agents.js",
        "./metalbrain/skills/*.md": "./metalbrain/skills/*.md",
        "./metalbrain/rules/*.md": "./metalbrain/rules/*.md",
      },
    }),
    [`${directory}/agents.js`]: `export default ${contributed};`,
    [`${directory}/metalbrain/skills/guide.md`]: `---\ntitle: Guide\ndescription: Guides.\n---\n\n${body}\n`,
    [`${directory}/metalbrain/rules/terms.md`]: "---\ntitle: Terms\ndescription: Terms.\n---\n\nTerms.\n",
    [`${directory}/metalbrain/skills/guide/steps.md`]: "Steps.\n",
  });

  if (directory === owned) {
    mkdirSync(project.resolve("node_modules/@fixtures"), { recursive: true });

    symlinkSync(
      project.resolve(directory),
      project.resolve("node_modules/@fixtures/instructions"),
    );
  }

  await checkOwnProject(project.root, "readings");
}

const link = "<!-- @skill-file steps.md -->\n<!-- @end -->";

const steps = { "skills/guide/steps": "condition" };

describe("findReadingViolations", () => {
  test("fails on a document a project's own entry links undeclared, naming both", async () => {
    await expect(check(owned, { body: link })).rejects.toThrow(
      /skills\/guide\.md: skills\/guide\/steps: linked/u,
    );
  });

  test("passes the same entry while its package is unlisted", async () => {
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
