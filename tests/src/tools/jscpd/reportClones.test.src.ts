import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { entrypoint, index, utils } from "#project/roles";
import { runSync, settleChanges } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { createSyncedRepository } from "#tests/helpers/createSyncedRepository.ts";
import { listScannedFiles } from "#tools/jscpd/operations/listScannedFiles.ts";
import { reportClones } from "#tools/jscpd/operations/reportClones.ts";
import { resolveJscpdArguments } from "#tools/jscpd/operations/resolveJscpdArguments.ts";

function createSource(name: string): string {
  return `export function ${name}(values: number[]): number {
  let total = 0;

  for (const value of values) {
    if (value > 10) {
      total += value * 2;
    } else {
      total -= value / 3;
    }
  }

  const result = total + values.length;

  return result > 100 ? result - 100 : result;
}
`;
}

function createRepository() {
  return createSyncedRepository(
    {
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: { jscpd: "*" },
      }),
      "engrenage.config.ts": "export default {};\n",
      "src/first.ts": createSource("first"),
      "src/second.ts": createSource("second"),
      "src/third.ts": "export const third = 1;\n",
      "tests/third.test.ts": "export const test = 1;\n",
      "tests/fixtures/third.ts": "export const fixture = 1;\n",
    },
    ["jscpd"],
  );
}

describe("reportClones", () => {
  test("reports clones between a foreign namespace's Python files, leaving out uncommitted and ignored ones", async () => {
    const pythonSource = `def total(values):
    result = 0
    for value in values:
        if value > 10:
            result += value * 2
        else:
            result -= value / 3
    count = len(values)
    final = result + count
    if final > 100:
        return final - 100
    return final
`;

    const { project } = await createGitRepository(
      {
        "package.json": JSON.stringify({
          name: "project",
          type: "module",
          devDependencies: { jscpd: "*" },
        }),
        ".gitignore": "node_modules\nfonts/out/\n",
        "engrenage.config.ts": `export default {
  environments: { fonts: { preset: "foreign", languages: ["python"], dirs: ["fonts"], purpose: "Builds the fonts." } },
};\n`,
        "fonts/first.py": pythonSource,
        "fonts/.venv/lib/site.py": pythonSource,
        "fonts/tools/__pycache__/first.py": pythonSource,
        "fonts/out/copy.py": pythonSource,
      },
      ["jscpd"],
    );

    project.write("fonts/second.py", pythonSource);

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    expect(await listScannedFiles(config)).toEqual([
      "fonts/first.py",
      "fonts/second.py",
    ]);

    expect(await reportClones(config, { files: ["fonts/second.py"] })).toMatch(
      /fonts\/first\.py:1-12 ~ fonts\/second\.py:1-12/,
    );
  });

  test("reports only the new clones of the changed files", async () => {
    const { project } = await createRepository();

    project.write("src/third.ts", createSource("third"));

    const report = await reportClones(await loadConfig(project.root), {
      files: ["src/third.ts"],
    });

    expect(report).toMatch(/(first|second)\.ts:1-15 ~ src\/third\.ts:1-15/);

    expect(report).not.toMatch(/first\.ts:1-15 ~ second\.ts:1-15/);
  });

  test("reports clones in test files", async () => {
    const { project } = await createRepository();

    project.write("tests/third.test.ts", createSource("third"));

    const report = await reportClones(await loadConfig(project.root), {
      files: ["tests/third.test.ts"],
    });

    expect(report).toMatch(/third\.test\.ts:1-15/);
  });

  test("ignores fixtures", async () => {
    const { project } = await createRepository();

    project.write("tests/fixtures/third.ts", createSource("third"));

    expect(
      await reportClones(await loadConfig(project.root), {
        files: ["tests/fixtures/third.ts"],
      }),
    ).toBeUndefined();
  });

  test("ignores generated barrels but not modules duplicating code", async () => {
    const names = [
      "alpha",
      "beta",
      "gamma",
      "delta",
      "epsilon",
      "zeta",
      "eta",
      "theta",
      "iota",
      "kappa",
      "lambda",
      "mu",
    ];

    const modules = fromEntries(
      map(names, (name) => {
        return [
          `src/modules/first/utils/${name}.ts`,
          `export function ${name}() {}\n`,
        ];
      }),
    );

    const { project } = await createSyncedRepository(
      {
        "package.json": JSON.stringify({
          name: "project",
          type: "module",
          devDependencies: { jscpd: "*" },
        }),
        "tsconfig.json": "{}",
        "engrenage.config.ts": `export default ${JSON.stringify({
          preset: "library",
          src: {
            roles: [
              index(),
              entrypoint(),
              utils({ collected: true, public: true }),
            ],
            structure: {
              namespaces: {
                modules: {
                  children: "domains",
                  domains: {
                    "*": { public: true },
                    "second": { collects: ["utils"] },
                  },
                },
              },
            },
          },
        })};\n`,
        "src/modules/first/utils/total.ts": createSource("total"),
        "src/modules/second/utils/omega.ts": "export function omega() {}\n",
      },
      ["jscpd"],
    );

    for (const [file, content] of entries(modules)) {
      project.write(file, content);
    }

    const config = await loadConfig(project.root, {
      reporter: createTestReporter(),
    });

    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });

    loadConfig.refresh(project.root);

    expect(
      await reportClones(await loadConfig(project.root), {
        files: ["src/modules/first/entry.ts", "src/modules/second/entry.ts"],
      }),
    ).toBeUndefined();

    project.write("src/modules/second/utils/copy.ts", createSource("copy"));

    expect(
      await reportClones(await loadConfig(project.root), {
        files: ["src/modules/second/utils/copy.ts"],
      }),
    ).toMatch(/copy\.ts:1-15/);
  });

  test("reports only the gate's files among the new clones", async () => {
    const { project } = await createRepository();

    project.write("src/third.ts", createSource("third"));

    project.write("tests/third.test.ts", createSource("test"));

    const report = await reportClones(await loadConfig(project.root), {
      files: ["src/third.ts"],
    });

    expect(report).toMatch(/third\.ts:1-15/);

    expect(report).not.toMatch(/third\.test\.ts/);
  });

  test("reports the clones added since a ref", async () => {
    const { project, commit } = await createRepository();

    project.write("src/third.ts", createSource("third"));

    commit("third");

    const report = await reportClones(await loadConfig(project.root), {
      since: "HEAD~1",
    });

    expect(report).toMatch(/third\.ts:1-15/);

    expect(report).not.toMatch(/first\.ts:1-15 ~ second\.ts:1-15/);
  });

  test("reports the clones added since a ref down to a minimum token count", async () => {
    const { project, commit } = await createRepository();

    const shortSource = `export function short(value: number): number {
  const a = value + 1;
  const b = a * 2;
  const c = b - 3;
  const d = c / 4;
  return d;
}
`;

    project.write("src/short.ts", shortSource);

    project.write("src/shortCopy.ts", shortSource);

    commit("short");

    const config = await loadConfig(project.root);

    expect(
      await reportClones(config, { since: "HEAD~1", skipped: ["ast"] }),
    ).toBeUndefined();

    expect(
      await reportClones(config, {
        since: "HEAD~1",
        minTokens: 10,
        skipped: ["ast"],
      }),
    ).toMatch(/short\.ts:1-7 ~ src\/shortCopy\.ts:1-7 \(exact\)/);
  });

  test("reports nothing since a ref when no file is scanned", async () => {
    const { project, commit } = await createSyncedRepository(
      {
        "package.json": JSON.stringify({
          name: "project",
          type: "module",
          devDependencies: { jscpd: "*" },
        }),
        "engrenage.config.ts": "export default {};\n",
        "notes/first.ts": createSource("first"),
      },
      ["jscpd"],
    );

    project.write("notes/second.ts", createSource("second"));

    commit("second");

    expect(
      await reportClones(await loadConfig(project.root), { since: "HEAD~1" }),
    ).toBeUndefined();
  });
});

test("passes jscpd absolute paths, which it never shortens to file names, and the detection settings the arguments leave unset", async () => {
  const { project } = await createRepository();

  const args = await resolveJscpdArguments(await loadConfig(project.root), [
    "--min-tokens",
    "10",
    "--max-gap-lines",
    "0",
  ]);

  expect(args.slice(0, 7)).toEqual([
    "--min-tokens",
    "10",
    "--max-gap-lines",
    "0",
    "--absolute",
    "--ignore-identifiers=consistent",
    "--similarity",
  ]);

  expect(args).toContain(project.resolve("src/first.ts"));
});
