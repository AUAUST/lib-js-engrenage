import { expect, test } from "vitest";

import { indexOf, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { checkWithEslint } from "#tools/eslint/operations/checkWithEslint.ts";
import { planEslintRuns } from "#tools/eslint/operations/planEslintRuns.ts";

test("lints each environment in a run of its own and reports each error once", async () => {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
    "engrenage.config.ts": "export default {};\n",
    "eslint.config.mjs": 'export default [{ files: ["**/*.ts"], rules: { "no-debugger": "error" } }];\n',
    "src/a.ts": "debugger;\nexport const a = 1;\n",
    "tests/a.test.ts": 'import { a } from "../src/a.ts";\n\ndebugger;\nexport const b = a;\n',
  });

  linkPackage("eslint", project.resolve("node_modules/eslint"));

  const config = await loadConfig(project.root);

  const runs = await planEslintRuns(config, []);

  expect(map(runs, (run) => run.slice(indexOf(run, "--") + 1))).toEqual([
    ["engrenage.config.ts"],
    ["src/a.ts"],
    ["tests/a.test.ts"],
    ["eslint.config.mjs", "package.json"],
  ]);

  const { ok, output } = await checkWithEslint(config);

  expect(ok).toBe(false);

  expect(output.match(/no-debugger/gu)).toHaveLength(2);
});

test("plans the runs of absolute operands as those of relative ones", async () => {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
    "engrenage.config.ts": "export default {};\n",
    "src/a.ts": "export const a = 1;\n",
    "src/dir/b.ts": "export const b = 1;\n",
    "tests/a.test.ts": "export {};\n",
  });

  const config = await loadConfig(project.root);

  const operands = ["src/a.ts", "src/dir", "tests/*.ts"];

  const runs = await planEslintRuns(
    config,
    map(operands, (operand) => project.resolve(operand)),
  );

  expect(runs).toEqual(await planEslintRuns(config, operands));

  expect(map(runs, (run) => run.slice(indexOf(run, "--") + 1))).toEqual([
    ["src/a.ts", "src/dir/b.ts"],
    ["tests/a.test.ts"],
  ]);
});

test("advises pruning stale suppressions on the files holding them", async () => {
  const project = createTemporaryProject({
    "package.json": '{"name":"project","type":"module","devDependencies":{"eslint":"*"}}',
    "engrenage.config.ts": "export default {};\n",
    "eslint.config.mjs": 'export default [{ files: ["**/*.ts"], rules: { "no-debugger": "error" } }];\n',
    "eslint-suppressions.json": JSON.stringify({
      "src/$id.ts": {
        "no-debugger": { count: 1 },
      },
      "src/moved.ts": {
        "no-debugger": { count: 1 },
      },
    }),
    "src/$id.ts": "export const a = 1;\n",
  });

  linkPackage("eslint", project.resolve("node_modules/eslint"));

  const { ok, output } = await checkWithEslint(await loadConfig(project.root));

  expect(ok).toBe(false);

  expect(output).toContain("`pnpm engrenage eslint:fix 'src/$id.ts'`");

  expect(output).not.toContain("--prune-suppressions");
});
