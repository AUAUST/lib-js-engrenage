import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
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
test(
  "a command that only loads the config never imports the ESLint engine",
  { timeout: binaryTimeout },
  async () => {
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

    const urls = stderr.split("\n");

    expect(urls).toContainEqual(expect.stringContaining("/valibot/"));

    expect(
      urls.filter((url) => {
        return url.includes("/node_modules/") && url.includes("eslint");
      }),
    ).toEqual([]);
  },
);

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test(
  "the eager command tree never imports Git, Prettier or prompt modules",
  { timeout: binaryTimeout },
  async () => {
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

    const urls = stderr.split("\n");

    expect(
      urls.filter((url) => {
        return (
          url.includes("/src/tools/git/") ||
          url.includes("/src/tools/prettier/") ||
          url.includes("/@clack/prompts/")
        );
      }),
    ).toEqual([]);
  },
);
