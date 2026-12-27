import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { createRolePreset, utils } from "@auaust/engrenage/roles";
import { find, map } from "@auaust/toolkit/array";
import { keys, record } from "@auaust/toolkit/object";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function createProject(config: object) {
  return createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "engrenage.config.ts": `export default ${JSON.stringify(config)};\n`,
    "src/.gitkeep": "",
    "tests/.gitkeep": "",
  });
}

describe("roles", () => {
  test("reject the former scoped flag as an unknown key", async () => {
    const project = createProject({
      src: { roles: [{ name: "hooks", scoped: true }] },
    });

    const config = await loadConfig(project.root);

    await expect(config.resolve("environmentRoles")).rejects.toThrow(
      'Unknown key "',
    );
  });

  test("resolve each environment's default roles extended by its list, and only the layout's roles for a commands environment", async () => {
    const project = createProject({
      src: { roles: [utils({ nesting: 1 })] },
    });

    const config = await loadConfig(project.root);

    const roles = await config.resolve("environmentRoles");

    expect(roles.src?.roles).toMatchObject({
      index: expect.anything(),
      utils: expect.objectContaining({ nesting: 1 }),
    });

    expect(keys(roles.tests?.roles ?? {})).toEqual(
      expect.arrayContaining([
        "testfixtures",
        "testdoubles",
        "testhelpers",
        "testsetup",
      ]),
    );

    expect(keys(roles.tests?.roles ?? {})).not.toContain("utils");

    expect(keys(roles.bin?.roles ?? {})).toEqual([
      "index",
      "executable",
      "actions",
      "commands",
    ]);
  });

  test("read the tests environment's doubles and helpers from their plain directory names only, never from their role names", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "src/.gitkeep": "",
      "tests/doubles/fakeClock.ts": "",
      "tests/helpers/createProject.ts": "",
      "tests/testdoubles/c.ts": "",
      "tests/testutils/a.ts": "",
      "tests/utils/b.ts": "",
    });

    const structure = await (
      await loadConfig(project.root)
    ).resolve("structure");

    const nodes = new Map(
      map(structure.tests!.root.children, (node) => [node.name, node] as const),
    );

    expect(nodes.get("doubles")).toMatchObject({
      kind: "role",
      role: "testdoubles",
    });

    expect(nodes.get("helpers")).toMatchObject({
      kind: "role",
      role: "testhelpers",
      effects: { evaluation: "confined", invocation: "effectful" },
    });

    for (const name of ["testdoubles", "testutils", "utils"]) {
      expect(nodes.get(name)).not.toMatchObject({ kind: "role" });
    }
  });

  test("read a role declaring aliases only from them, its name included when listed", async () => {
    async function readRoles(aliases: readonly string[]) {
      const project = createTemporaryProject({
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default ${JSON.stringify({
          src: { roles: [utils({ aliases: [...aliases] })] },
        })};\n`,
        "src/a/index.ts": "",
        "src/a/helpers/x.ts": "",
        "src/a/utils/y.ts": "",
      });

      const structure = await (
        await loadConfig(project.root)
      ).resolve("structure");

      const domain = find(structure.src!.root.children, ({ name }) => {
        return name === "a";
      });

      return record(
        map(domain?.children ?? [], ({ name, role }) => [name, role]),
      );
    }

    expect(await readRoles(["helpers"])).toEqual({
      helpers: "utils",
      utils: undefined,
    });

    expect(await readRoles(["utils", "helpers"])).toEqual({
      helpers: "utils",
      utils: "utils",
    });
  });

  test("resolve no roles for a disabled environment", async () => {
    const project = createProject({ tests: false });

    const config = await loadConfig(project.root);

    expect((await config.resolve("environmentRoles")).tests?.roles).toEqual({});
  });

  test("report two roles named alike in one list and nest a built preset", async () => {
    const duplicated = createProject({
      src: { roles: [utils(), utils()] },
    });

    await expect(
      (await loadConfig(duplicated.root)).resolve("environmentRoles"),
    ).rejects.toThrow("src.roles[13] and src.roles[14] are both named utils");

    const helpers = createRolePreset({
      name: "helpers",
      purpose: "Helpers.",
    });

    const nested = createProject({
      src: { roles: [utils({ roles: [helpers()] })] },
    });

    expect(
      (await (await loadConfig(nested.root)).resolve("environmentRoles")).src
        ?.roles.utils,
    ).toMatchObject({ roles: ["utils/helpers"] });
  });
});
