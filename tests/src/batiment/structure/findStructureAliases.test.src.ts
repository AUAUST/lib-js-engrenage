import { expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { findStructureAliases } from "#batiment/structure";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

test("labels a domain and its qualified directory by their shortest pattern alias, whatever its syntax", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "app", type: "module" }),
    "engrenage.config.ts": 'export default { src: { dirs: ["storefront", "admin"] } };\n',
    "storefront/.namespace.json": JSON.stringify({ qualified: true }),
    "storefront/ui/index.ts": "",
    "admin/pages/index.ts": "",
  });

  const { src } = await (await loadConfig(project.root)).resolve("structure");

  if (src === undefined) {
    throw new Error("The src namespace has no structure");
  }

  const aliases = map(
    [
      { key: "app.storefront.ui.*", path: "storefront/ui" },
      { key: "storefront.ui.*", path: "storefront/ui" },
      { key: "storefront.ui", path: "storefront/ui" },
      { key: "pages.*" },
    ],
    (alias) => {
      return {
        target: "",
        source: "",
        ...alias,
      };
    },
  );

  expect(findStructureAliases(src, aliases)).toEqual(
    new Map([
      ["storefront/ui", "storefront.ui.…"],
      ["storefront", "storefront.…"],
    ]),
  );
});
