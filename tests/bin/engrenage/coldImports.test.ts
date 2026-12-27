import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { expect, test } from "vitest";

import { filter, last } from "@auaust/toolkit/array";
import { includes, split } from "@auaust/toolkit/string";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";

const run = promisify(execFile);

const recordResolutions = `
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, next) {
    const resolved = next(specifier, context);

    process.stderr.write(resolved.url + "\\n");

    return resolved;
  },
});
`;

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test("a command that only loads the config never imports the ESLint engine", async () => {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "project",
      type: "module",
    }),
    "engrenage.config.ts": 'export default { environments: { src: { execution: { syntax: "2026-10" } } } };\n',
  });

  const { stderr } = await run(
    process.execPath,
    [
      "--import",
      `data:text/javascript,${encodeURIComponent(recordResolutions)}`,
      getExecutable("batiment"),
      "map",
    ],
    { cwd: project.root },
  );

  const urls = split(stderr, "\n");

  expect(urls).toContainEqual(expect.stringContaining("/valibot/"));

  expect(
    filter(urls, (url) => {
      const [, ...installed] = split(url, "/node_modules/");

      return includes(last(installed), "eslint");
    }),
  ).toEqual([]);
});

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test("the eager command tree never imports Git, Prettier or prompt modules", async () => {
  const project = createTemporaryProject();

  const { stderr } = await run(
    process.execPath,
    [
      "--import",
      `data:text/javascript,${encodeURIComponent(recordResolutions)}`,
      getExecutable(),
      "--version",
    ],
    { cwd: project.root },
  );

  const urls = split(stderr, "\n");

  expect(
    filter(urls, (url) => {
      return (
        includes(url, "/src/tools/git/") ||
        includes(url, "/src/tools/prettier/") ||
        includes(url, "/@clack/prompts/")
      );
    }),
  ).toEqual([]);
});
