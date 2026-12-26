import { expect, test } from "vitest";

import { loadIssueCheckouts } from "#metalbrain/commands";
import { loadConfig } from "#project/config";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createProjectSource } from "#tools/metalbrain";

test("counts the checkouts engrenage links for issues", async () => {
  const linked = createCheckout("acme/tool");

  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/consumer"}',
    "engrenage.config.ts": 'export default { github: { repositories: { tool: { repository: "acme/tool", visibility: "public" } } } };',
    ".config/engrenage/links.json": JSON.stringify({
      tool: {
        package: "tool",
        directory: linked.root,
        installed: "../.pnpm/tool",
      },
    }),
  });

  const source = createProjectSource(await loadConfig(project.root));

  await expect(loadIssueCheckouts(source, project.root)).resolves.toEqual([
    expect.objectContaining({ repository: "acme/tool", root: linked.root }),
  ]);
});
