import { expect, test } from "vitest";

import { toPromise } from "@auaust/toolkit/async";

import { loadConfig } from "#project/config";
import { createCheckout } from "#tests/helpers/createCheckout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import { createHostFunctions } from "#tools/metalbrain/adapters/createHostFunctions.ts";

test("answers metalbrain with the checkouts engrenage links", async () => {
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

  const config = await loadConfig(project.root);

  await expect(
    createHostFunctions(() => toPromise(config)).listLinkedCheckouts(
      project.root,
    ),
  ).resolves.toEqual({
    tool: { directory: linked.root },
  });
});
