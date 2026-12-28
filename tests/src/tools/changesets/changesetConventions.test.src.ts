import { expect, test } from "vitest";

import { fillReference } from "@auaust/metalbrain/hosting/v1";

import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { openOwnProject } from "#tests/helpers/openOwnProject.ts";
import { changesetConventions } from "#tools/changesets/constants";

test("renders the changelog verbs, bump levels, breaking marks and note caps", () => {
  expect(changesetConventions).toBe(`| Verb | Change |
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

A \`Migrate:\` note holds at most 50 words, code spans and paths included, and 5 numbered steps.`);
});

test("the changesets rule holds them in its place for them", async () => {
  const { root } = createHostedProject({
    "package.json": JSON.stringify({
      type: "module",
      devDependencies: { "@changesets/cli": "*" },
    }),
    "engrenage.config.ts": "export default {};",
    "node_modules/@changesets/cli/package.json": '{ "name": "@changesets/cli", "version": "3.0.0" }',
  });

  const { project } = await openOwnProject(root);

  await expect(
    fillReference(project, {
      args: ["@auaust/engrenage/metalbrain/rules/changesets.md"],
      file: ".claude/rules/changesets.md",
    }),
  ).resolves.toEqual({
    body: expect.stringContaining(`\n\n${changesetConventions}\n\n`),
  });
});
