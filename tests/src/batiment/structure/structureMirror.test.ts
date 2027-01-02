import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import {
  components,
  entry,
  testfixtures,
  testsetup,
} from "@auaust/engrenage/roles";
import { find, map } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { flattenStructure } from "#tests/helpers/flattenStructure.ts";
import { loadStructure } from "#tests/helpers/loadStructure.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const sourceRoles = renderCodeRoles(entry(), components());

const testsRoles = renderCodeRoles(testfixtures(), testsetup());

describe("tests mirror", () => {
  async function describeTests(mirror: boolean, extra: string[]) {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/entry.ts": "",
      "src/a/b/index.ts": "",
      ...record(
        map(
          ["tests/src/a/x.test.ts", "tests/fixtures/any/f.txt", ...extra],
          (file) => [file, ""],
        ),
      ),
      "engrenage.config.ts": `export default { src: { roles: ${sourceRoles} }, tests: { mirror: ${mirror}, roles: ${testsRoles} } };\n`,
    });

    const config = await loadConfig(project.root);

    const structure = (await config.resolve("structure")).tests!;

    return {
      structure,
      nodes: new Map(
        map(flattenStructure(structure.root), (node) => {
          return [node.path, node] as const;
        }),
      ),
    };
  }

  test("mirror requires the counterpart of every directory below a root key", async () => {
    const { structure, nodes } = await describeTests(true, [
      "tests/src/a/c/y.test.ts",
      "tests/hello/z.test.ts",
    ]);

    expect(nodes.get("tests/src")).toMatchObject({
      kind: "mirror",
      mirror: { namespace: "src" },
    });

    expect(nodes.get("tests/src/a")).toMatchObject({
      kind: "mirror",
      mirror: { namespace: "src", path: "src/a" },
    });

    expect(nodes.get("tests/fixtures")).toMatchObject({
      kind: "role",
    });

    expect(
      map(structure.unclassified, ({ path, reason }) => [path, reason]),
    ).toEqual([
      ["tests/hello", "unknown root key"],
      ["tests/src/a/c", "missing counterpart"],
    ]);
  });

  test("a mirror takes the kind of its counterpart, not its name", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/entry.ts": "",
      "src/a/utils/index.ts": "",
      "src/a/b/index.ts": "",
      "src/a/b/utils/x.ts": "",
      "tests/src/a/utils/x.test.ts": "",
      "tests/src/a/b/utils/y.test.ts": "",
      "engrenage.config.ts": `export default { src: { roles: ${sourceRoles} }, tests: { mirror: true, roles: ${testsRoles} } };\n`,
    });

    const structure = await loadStructure(project.root);

    const nodes = new Map(
      map(flattenStructure(structure.tests!.root), (node) => {
        return [node.path, node] as const;
      }),
    );

    expect(nodes.get("tests/src/a/utils")).toMatchObject({
      kind: "mirror",
    });

    expect(nodes.get("tests/src/a/b/utils")).toMatchObject({
      kind: "role",
      role: "utils",
    });
  });

  test("reports and ignores a metadata file in the mirrored environment", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/entry.ts": "",
      "src/a/index.ts": "",
      "tests/src/a/x.test.ts": "",
      "tests/src/a/.domain.json": '{ "purpose": "Tests of a." }',
      "engrenage.config.ts": `export default { src: { roles: ${sourceRoles} }, tests: { mirror: true, roles: ${testsRoles}, structure: { purpose: "Tests." } } };\n`,
    });

    const structure = await loadStructure(project.root);

    expect(structure.tests?.diagnostics).toMatchObject([
      {
        code: "mirrored-metafile",
        blocking: true,
        files: ["tests/src/a/.domain.json"],
      },
    ]);

    const mirrored = find(
      flattenStructure(structure.tests!.root),
      ({ path }) => {
        return path === "tests/src/a";
      },
    );

    expect(mirrored?.purpose).toBeUndefined();
  });

  test("roots accepts any directory below a root key", async () => {
    const { structure, nodes } = await describeTests(false, [
      "tests/src/anything/deep/y.test.ts",
      "tests/hello/z.test.ts",
    ]);

    expect(nodes.get("tests/src/anything/deep")).toMatchObject({
      kind: "mirror",
    });

    expect(map(structure.unclassified, ({ path }) => path)).toEqual([
      "tests/hello",
    ]);
  });
});
