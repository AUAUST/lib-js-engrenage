import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { loadFragmentRenderer } from "@auaust/metalbrain/commands";
import { includes } from "@auaust/toolkit/string";

import { resolveDataFile } from "#foundation/data";
import { splitFrontmatter } from "#foundation/markdown";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";

async function loadRenderer(installed: boolean) {
  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": JSON.stringify({
        type: "module",
        devDependencies: installed ? { "@changesets/cli": "*" } : {},
      }),
      "engrenage.config.ts": "export default {};",
      ...(installed
        ? {
            "node_modules/@changesets/cli/package.json": '{ "name": "@changesets/cli", "version": "3.0.0" }',
          }
        : {}),
    }),
  );

  return await loadFragmentRenderer(
    await loadProjectSource(await loadConfig(project.root)),
  );
}

test("renders a rule's `@changesets` block as the changelog verbs, bump levels, breaking marks and note caps", async () => {
  const renderer = await loadRenderer(true);

  expect(
    await renderer.render(
      "# Changesets\n\n<!-- @changesets -->\n<!-- @end -->\n",
      "rules/changesets.md",
    ),
  ).toBe(`# Changesets

| Verb | Change |
| --- | --- |
| \`Add\` | A new capability |
| \`Change\` | A change to existing behavior, a rename, replacement or new requirement included |
| \`Deprecate\` | A capability kept for now and set to be removed |
| \`Remove\` | A capability removed |
| \`Fix\` | A bug fixed |
| \`Secure\` | A vulnerability fixed |

| Bump | Applies to |
| --- | --- |
| \`major\` | From \`1.0.0\`, each breaking change |
| \`minor\` | Below \`1.0.0\`, each breaking change |
| \`patch\` | Below \`1.0.0\`, every other change |

A changeset bumping a package to the bump its breaking changes take holds a \`<Verb>!\` line, and one holding a \`<Verb>!\` line bumps a package to at least that bump.

A \`Migrate:\` note holds at most 50 words, code spans and paths included, and 5 numbered steps.
`);
});

test.each([{ installed: true }, { installed: false }])(
  "renders the shipped changesets rule's conventions only where `@changesets/cli` is installed: $installed",
  async ({ installed }) => {
    const renderer = await loadRenderer(installed);

    const { body } = splitFrontmatter(
      readFileSync(
        resolveDataFile("@auaust/engrenage/metalbrain/rules/changesets.md"),
        "utf-8",
      ),
    );

    expect(
      includes(
        await renderer.render(body, "rules/changesets.md"),
        "`Deprecate`",
      ),
    ).toBe(installed);
  },
);
