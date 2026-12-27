import { describe, expect, test } from "vitest";

import { flatMap, map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { reportStructure } from "#project/structure/operations/reportStructure.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createWorkspaceProject } from "#tests/helpers/createWorkspaceProject.ts";
import type { LanguageEntry } from "#batiment/languages";

async function reportCycles(root: string) {
  const { facts } = await reportStructure(await loadConfig(root));

  return facts.cycles;
}

function cyclesOf(
  files: Record<string, string>,
  typescript = "{}",
  fixtures: readonly LanguageEntry[] = [],
  source = '{ execution: { globals: "node", syntax: 24 } }',
) {
  const extension = {
    name: "fixture/languages",
    batiment: {
      name: "fixture/languages",
      contributes: { languages: fixtures },
    },
  };

  const languages = JSON.stringify([
    "typescript",
    ...map(fixtures, ({ name }) => name),
  ]);

  const { root } = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "tsconfig.json": "{}",
    "engrenage.config.ts": `export default { extensions: [${JSON.stringify(extension)}], environments: { src: { languages: ${languages}, ...${source} } }, typescript: ${typescript} };\n`,
    "src/index.ts": "",
    ...files,
  });

  return reportCycles(root);
}

describe("import cycles", () => {
  test("reports the path of two peer domains importing each other's index at runtime", async () => {
    const cycles = await cyclesOf({
      "src/a/index.ts": 'export { b } from "#b/index";\nexport const a = 1;\n',
      "src/b/index.ts": 'import { a } from "#a/index";\nexport const b = a;\n',
    });

    expect(cycles).toEqual([
      ["src/a/index.ts", "src/b/index.ts", "src/a/index.ts"],
    ]);
  });

  test("ignores the same pair with type-only imports", async () => {
    const cycles = await cyclesOf({
      "src/a/index.ts": 'export type { B } from "#b/index";\nexport type A = 1;\n',
      "src/b/index.ts": 'import type { A } from "#a/index";\nexport type B = A;\n',
    });

    expect(cycles).toEqual([]);
  });

  test("keeps an import whose specifiers are all inline type", async () => {
    const cycles = await cyclesOf({
      "src/a.ts": 'import { type B } from "./b";\nexport type A = B;\n',
      "src/b.ts": 'import { a } from "./a";\nexport type B = typeof a;\n',
    });

    expect(cycles).toEqual([["src/a.ts", "src/b.ts", "src/a.ts"]]);
  });

  test("reads a dot-named module, but none in a dot-named directory", async () => {
    const cycles = await cyclesOf({
      "src/.a.ts": 'import { b } from "./b";\nexport const a = b;\n',
      "src/b.ts": 'import { a } from "./.a";\nexport const b = a;\n',
      "src/.cache/.c.ts": 'import { d } from "./d";\nexport const c = d;\n',
      "src/.cache/d.ts": 'import { c } from "./.c";\nexport const d = c;\n',
    });

    expect(cycles).toEqual([["src/.a.ts", "src/b.ts", "src/.a.ts"]]);
  });

  test("counts an import used only as a type, without `import type`, as a runtime edge only under verbatimModuleSyntax", async () => {
    const files = {
      "src/a.ts": 'import { B } from "./b";\nexport type A = B;\n',
      "src/b.ts": 'import { a } from "./a";\nexport type B = typeof a;\nexport const b = 1;\n',
    };

    expect(await cyclesOf(files, "{ verbatimModuleSyntax: false }")).toEqual(
      [],
    );

    expect(await cyclesOf(files, "{ verbatimModuleSyntax: true }")).toEqual([
      ["src/a.ts", "src/b.ts", "src/a.ts"],
    ]);
  });

  test("reports a sub-domain reaching its ancestor's module that imports the sub-domain's index", async () => {
    const cycles = await cyclesOf({
      "src/feature/index.ts": 'export { helper } from "./utils/helper";\n',
      "src/feature/utils/helper.ts": 'import { child } from "../sub/index";\nexport const helper = child;\n',
      "src/feature/sub/index.ts": 'import { helper } from "../utils/helper";\nexport const child = helper;\n',
    });

    expect(cycles).toEqual([
      [
        "src/feature/sub/index.ts",
        "src/feature/utils/helper.ts",
        "src/feature/sub/index.ts",
      ],
    ]);
  });

  test("reports a cycle through a .tsx module an alias names without its extension", async () => {
    const cycles = await cyclesOf(
      {
        "src/a/index.ts": 'export { b } from "#b/CardView";\nexport const a = 1;\n',
        "src/b/CardView.tsx": 'import { a } from "#a/index";\nexport const b = a;\n',
      },
      "{}",
      [],
      '{ languages: [{ name: "typescript", options: { tsx: "solid" } }], execution: { globals: "node", syntax: 24 } }',
    );

    expect(cycles).toEqual([
      ["src/a/index.ts", "src/b/CardView.tsx", "src/a/index.ts"],
    ]);
  });

  test("resolves no import to a file of a language without modules", async () => {
    const files = {
      "src/a.ts": 'import { b } from "./b.liquid";\nexport const a = b;\n',
      "src/b.liquid": 'import { a } from "./a";\nexport const b = a;\n',
    };

    const liquid = { name: "liquid-fixture", extensions: [".liquid"] };

    expect(await cyclesOf(files, "{}", [liquid])).toEqual([]);

    expect(await cyclesOf(files, "{}", [{ ...liquid, modules: true }])).toEqual(
      [["src/a.ts", "src/b.liquid", "src/a.ts"]],
    );
  });

  test("reports a cycle inside a workspace through its own aliases", async () => {
    const { root } = createWorkspaceProject({
      "theme/.workspace.json": '{ "src": { "aliases": { "generated": false } } }',
      "theme/src/a.ts": 'import { b } from "#src/b";\nexport const a = b;\n',
      "theme/src/b.ts": 'import { a } from "#src/a";\nexport const b = a;\n',
    });

    expect(await reportCycles(root)).toEqual([
      ["theme/src/a.ts", "theme/src/b.ts", "theme/src/a.ts"],
    ]);
  });

  test("reports a cycle two workspaces close through relative imports", async () => {
    const { root } = createWorkspaceProject({
      "engrenage.config.ts": 'export default { workspaces: { globs: { "{lib,theme}": { name: "{dir}" } } } };\n',
      "lib/.workspace.json": "{}",
      "lib/package.json": '{ "name": "lib" }',
      "lib/src/c.ts": 'import { d } from "../../theme/src/d";\nexport const c = d;\n',
      "theme/src/d.ts": 'import { c } from "../../lib/src/c";\nexport const d = c;\n',
    });

    expect(await reportCycles(root)).toEqual([
      ["lib/src/c.ts", "theme/src/d.ts", "lib/src/c.ts"],
    ]);
  });

  test("reads each file in the languages of the environment placed nearest to it", async () => {
    const files = {
      "theme/src/legacy/a.ts": 'import { b } from "./b";\nexport const a = b;\n',
      "theme/src/legacy/b.ts": 'import { a } from "./a";\nexport const b = a;\n',
    };

    function cyclesUnder(languages: readonly string[]) {
      const { root } = createWorkspaceProject({
        ...files,
        "theme/.workspace.json": JSON.stringify({
          environments: {
            legacy: {
              preset: "src",
              dirs: ["src/legacy"],
              languages,
            },
          },
        }),
      });

      return reportCycles(root);
    }

    expect(await cyclesUnder([])).toEqual([]);

    expect(await cyclesUnder(["typescript"])).toEqual([
      [
        "theme/src/legacy/a.ts",
        "theme/src/legacy/b.ts",
        "theme/src/legacy/a.ts",
      ],
    ]);
  });

  test("transpiles each file with its own scope's verbatimModuleSyntax", async () => {
    const { root } = createWorkspaceProject({
      "engrenage.config.ts": 'export default { typescript: { verbatimModuleSyntax: true }, workspaces: { globs: { theme: { name: "{dir}" } } } };\n',
      "theme/.workspace.json": '{ "typescript": { "verbatimModuleSyntax": false } }',
      ...fromEntries(
        flatMap(["src", "theme/src"], (dir) => {
          return [
            [`${dir}/a.ts`, 'import { B } from "./b";\nexport type A = B;\n'],
            [
              `${dir}/b.ts`,
              'import { a } from "./a";\nexport type B = typeof a;\nexport const b = a;\n',
            ],
          ];
        }),
      ),
    });

    expect(await reportCycles(root)).toEqual([
      ["src/a.ts", "src/b.ts", "src/a.ts"],
    ]);
  });
});
