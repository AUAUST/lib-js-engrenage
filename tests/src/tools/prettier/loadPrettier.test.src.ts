import { mkdirSync } from "node:fs";

import { expect, test } from "vitest";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { loadPrettier } from "#tools/prettier/operations/loadPrettier.ts";

test("loads a Prettier installed after a first lookup missed it", () => {
  const project = createTemporaryProject({ "package.json": "{}" });

  mkdirSync(project.resolve("node_modules"));

  expect(loadPrettier(project.root)).toBeUndefined();

  linkPrettier(project.resolve("node_modules/prettier"));

  expect(loadPrettier(project.root)).toHaveProperty("format");
});
