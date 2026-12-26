import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";

const repository = {
  name: "@auaust/metalbrain",
  type: "module",
  exports: { "./kinds/constants": "./own.js" },
};

test("the package's own repository loads the release it declares, not its source", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      ...repository,
      devDependencies: { "@auaust/metalbrain": "^1.0.0" },
    }),
    "own.js": 'export const origin = "own source";',
    "node_modules/@auaust/metalbrain/package.json": JSON.stringify({
      ...repository,
      exports: { "./kinds/constants": "./release.js" },
    }),
    "node_modules/@auaust/metalbrain/release.js": 'export const origin = "release";',
  });

  expect(await loadMetalbrain(project.root, "kinds/constants")).toMatchObject({
    origin: "release",
  });
});
