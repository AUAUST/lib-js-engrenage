import { expect, test } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { createTemporaryProject } from "#tests/utils/createTemporaryProject.ts";
import { loadFragmentRenderer } from "#tools/metalbrain/operations/loadFragmentRenderer.ts";

test("renders a rule's `@changesets` block as the changelog verbs and bump levels", async () => {
  const project = createTemporaryProject({
    "node_modules/@changesets/cli/package.json": '{ "name": "@changesets/cli", "version": "3.0.0" }',
    "package.json": JSON.stringify({
      type: "module",
      devDependencies: { "@changesets/cli": "*" },
    }),
    "engrenage.config.ts": "export default {};",
  });

  const renderer = await loadFragmentRenderer(await loadConfig(project.root));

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
| \`major\` | From \`1.0.0\`, each breaking change. Only on the user's explicit decision |
| \`minor\` | Below \`1.0.0\`, each breaking change |
| \`patch\` | Below \`1.0.0\`, every other change |
`);
});
