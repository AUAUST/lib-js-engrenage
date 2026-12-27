import { expect, test } from "vitest";

import { filter } from "@auaust/toolkit/array";

import { recordLoadedModules } from "#tests/helpers/recordLoadedModules.ts";

const eslintModules = /\/src\/tools\/eslint\/index\.ts$|\/node_modules\/(?:eslint|typescript-eslint|@typescript-eslint\/[^/]+)\//u;

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test("importing the gate loads no ESLint engine", async () => {
  const urls = await recordLoadedModules('await import("#workflows/gate");');

  expect(urls).toContainEqual(
    expect.stringContaining("/src/workflows/gate/index.ts"),
  );

  expect(filter(urls, (url) => eslintModules.test(url))).toEqual([]);
});
