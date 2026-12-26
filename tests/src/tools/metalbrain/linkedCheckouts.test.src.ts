import { expect, test } from "vitest";

import { loadIssueCheckouts } from "@auaust/metalbrain/commands";

import { loadConfig } from "#project/config";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";

test("counts the checkouts engrenage links for issues", async () => {
  const linked = createCheckout("acme/tool");

  const project = hostMetalbrain(
    createTemporaryProject({
      "package.json": '{"type":"module","repository":"github:acme/consumer"}',
      "engrenage.config.ts": 'export default { github: { repositories: { tool: { repository: "acme/tool", visibility: "public" } } } };',
      ".config/engrenage/links.json": JSON.stringify({
        tool: {
          package: "tool",
          directory: linked.root,
          installed: "../.pnpm/tool",
        },
      }),
    }),
  );

  const source = await loadDeclaredSource(await loadConfig(project.root));

  await expect(loadIssueCheckouts(source, project.root)).resolves.toEqual([
    expect.objectContaining({ repository: "acme/tool", root: linked.root }),
  ]);
});
