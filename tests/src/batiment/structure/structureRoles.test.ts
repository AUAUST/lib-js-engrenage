import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { components, createRolePreset, entry } from "@auaust/engrenage/roles";
import { filter, flatMap, map, some, sort } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { createStructureProject } from "#tests/helpers/createStructureProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { describeStructure } from "#tests/helpers/describeStructure.ts";
import { flattenStructure } from "#tests/helpers/flattenStructure.ts";
import { loadStructure } from "#tests/helpers/loadStructure.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const sourceRoles = renderCodeRoles(entry(), components());

describe("files outside any role", () => {
  async function listUnclassifiedFiles(
    extra: Record<string, string>,
    strictness = "strict",
  ) {
    const { structure } = await describeStructure(
      `{ src: { strictness: "${strictness}", roles: ${sourceRoles} } }`,
      extra,
    );

    return filter(structure.diagnostics, ({ code }) => {
      return code === "unclassified-file";
    });
  }

  test("are each reported once, as an error under strict and a warning under loose", async () => {
    const extra = { "src/feature/notes.txt": "" };

    const reported = {
      code: "unclassified-file",
      namespace: "src",
      files: ["src/feature/notes.txt"],
    };

    expect(await listUnclassifiedFiles(extra)).toEqual([
      expect.objectContaining({ ...reported, severity: "error" }),
    ]);

    expect(await listUnclassifiedFiles(extra, "loose")).toEqual([
      expect.objectContaining({ ...reported, severity: "warning" }),
    ]);
  });

  test("are reported at a namespace root, in a namespace and in a domain, whatever their language, but not in an unclassified directory", async () => {
    const reported = await listUnclassifiedFiles({
      "src/stray.ts": "",
      "src/zone/stray.ts": "",
      "src/feature/Widget.vue": "",
    });

    expect(sort(flatMap(reported, ({ files }) => files))).toEqual([
      "src/feature/Widget.vue",
      "src/stray.ts",
      "src/zone/stray.ts",
    ]);
  });

  test("are not reported when they only make git keep their directory", async () => {
    expect(
      await listUnclassifiedFiles({
        "src/.gitkeep": "",
        "src/zone/.gitkeep": "",
        "src/feature/.gitkeep": "",
      }),
    ).toEqual([]);
  });

  test("are not reported when git ignores them, a directory holding only such files yielding no node", async () => {
    const { project } = await createGitRepository(
      {
        "package.json": '{ "name": "project", "type": "module" }',
        ".gitignore": "node_modules\n*.log\n",
        "engrenage.config.ts": "export default { src: {} };\n",
        "src/feature/index.ts": "",
        "src/feature/debug.log": "",
        "src/logs/run.log": "",
      },
      [],
    );

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ severity }) => {
        return severity === "error";
      }),
    ).toEqual([]);

    expect(
      map(src!.root.children, ({ path }) => {
        return path;
      }),
    ).toEqual(["src/feature"]);
  });
});

describe("files outside any role, by cause", () => {
  async function listFindings(project: { root: string }) {
    const structure = await loadStructure(project.root);

    return filter(structure.src!.diagnostics, ({ files }) => {
      return some(files, (file) => startsWith(file, "src/feature/"));
    });
  }

  test("are of an unselected language when their environment does not select it", async () => {
    const findings = await listFindings(
      createStructureProject(`{ src: { roles: ${sourceRoles} } }`, {
        "src/feature/legacy.mjs": "",
      }),
    );

    expect(findings).toEqual([
      expect.objectContaining({
        severity: "error",
        code: "unselected-language",
        namespace: "src",
        message: "src/feature/legacy.mjs matches no role of src: its language is javascript, and its environment src selects only typescript",
      }),
    ]);
  });

  test("are mislocated when a role of another namespace names them, unless its glob is catch-all", async () => {
    const findings = await listFindings(
      createStructureProject(`{ src: { roles: ${sourceRoles} } }`, {
        "bin/tool/index.ts": "",
        "bin/tool/executable.ts": "",
        "src/feature/executable.ts": "",
        "src/feature/other.ts": "",
      }),
    );

    expect(findings).toEqual([
      expect.objectContaining({
        severity: "error",
        code: "mislocated-file",
        message: "src/feature/executable.ts matches no role of src: its name matches the role executable of bin",
      }),
      expect.objectContaining({
        severity: "error",
        code: "unclassified-file",
        files: ["src/feature/other.ts"],
      }),
    ]);
  });
});

describe("inline roles", () => {
  const files = {
    "package.json": '{ "name": "project", "type": "module" }',
    "src/entry.ts": "",
    "src/x/index.ts": "",
    "src/x/game/types/T.ts": "",
    "src/x/types/T.ts": "",
    "src/other/index.ts": "",
    "src/other/types/T.ts": "",
    "src/ui/button/index.ts": "",
    "src/ui/button/widgets/W.ts": "",
    "src/elsewhere/index.ts": "",
    "src/elsewhere/widgets/W.ts": "",
  };

  async function describeProject(options: string) {
    const project = createTemporaryProject({
      ...files,
      "engrenage.config.ts": `export default ${options};\n`,
    });

    const config = await loadConfig(project.root);

    return new Map(
      map(
        flattenStructure((await config.resolve("structure")).src!.root),
        (node) => {
          return [node.path, node] as const;
        },
      ),
    );
  }

  const game = createRolePreset({ name: "game" });

  const arcade = createRolePreset({ name: "arcade" });

  const types = createRolePreset({ name: "types" });

  test("shadow a root role inside their owner only", async () => {
    const roles = renderCodeRoles(
      game({ roles: [types({ exports: "default" })] }),
    );

    const nodes = await describeProject(`{ src: { roles: ${roles} } }`);

    expect(nodes.get("src/x/game/types")).toMatchObject({
      kind: "role",
      role: "game/types",
    });

    expect(nodes.get("src/x/types")).toMatchObject({
      kind: "role",
      role: "types",
    });
  });

  test("fail when one list names a role twice, and pass across owners", async () => {
    const twice = renderCodeRoles(game({ roles: [types(), types()] }));

    await expect(
      describeProject(`{ src: { roles: ${twice} } }`),
    ).rejects.toThrow(
      "src.roles[14].roles[0] and src.roles[14].roles[1] are both named types",
    );

    const owners = renderCodeRoles(
      game({ roles: [types()] }),
      arcade({ roles: [types()] }),
    );

    const nodes = await describeProject(`{ src: { roles: ${owners} } }`);

    expect(nodes.get("src/x/game/types")).toMatchObject({
      role: "game/types",
    });
  });

  test("take `file` placeholders only as nested file roles", async () => {
    const roles = renderCodeRoles(
      createRolePreset({ name: "setup", file: "<domain>.setup.ts" })(),
    );

    await expect(
      describeProject(`{ src: { roles: ${roles} } }`),
    ).rejects.toThrow("gives the role setup `file` placeholders");
  });

  test("reject a `file` resolver function, naming the glob form", async () => {
    const setup = '{ name: "setup", file: () => "setup.ts" }';

    await expect(
      describeProject(
        `{ src: { roles: [...${renderCodeRoles()}, ${setup}] } }`,
      ),
    ).rejects.toThrow("Expected a glob or a list of globs");
  });

  test("fail when type-only with exported values", async () => {
    const roles = renderCodeRoles(
      createRolePreset({
        name: "shapes",
        typeOnly: true,
        exports: { values: "named" },
      })(),
    );

    await expect(
      describeProject(`{ src: { roles: ${roles} } }`),
    ).rejects.toThrow("The type-only role shapes exports values");
  });

  test("fail when exposed as subpaths without being public", async () => {
    const roles = renderCodeRoles(
      createRolePreset({
        name: "symbols",
        file: ["symbols.ts"],
        subpath: true,
      })(),
    );

    await expect(
      describeProject(`{ src: { roles: ${roles} } }`),
    ).rejects.toThrow("The role symbols sets `subpath` but is not public");
  });

  test("fail when exposed in every domain with a root-only index and no static file", async () => {
    const roles = renderCodeRoles(
      createRolePreset({
        name: "models",
        index: "root",
        public: true,
        subpath: true,
      })(),
    );

    await expect(
      describeProject(`{ src: { roles: ${roles} } }`),
    ).rejects.toThrow(
      'The role models sets `subpath` true with `index` "root"',
    );
  });

  test("a namespace enables are active only in its subtree", async () => {
    const roles = renderCodeRoles(
      createRolePreset({
        name: "widgets",
        exports: "named-match",
        optIn: true,
      })(),
    );

    const nodes = await describeProject(`{
      src: {
        roles: ${roles},
        structure: {
          namespaces: {
            ui: { roles: { enable: ["widgets"] } },
          },
        },
      },
    }`);

    expect(nodes.get("src/ui/button/widgets")).toMatchObject({
      kind: "role",
      role: "widgets",
    });

    expect(nodes.get("src/elsewhere/widgets")).toMatchObject({
      kind: "unclassified",
    });
  });
});

describe("unique roles", () => {
  const config = createRolePreset({ name: "config" });

  const helpers = createRolePreset({ name: "helpers" });

  async function describeProject(
    roles: string,
    sources: Readonly<Record<string, string>>,
  ) {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/a/index.ts": "",
      ...sources,
      "engrenage.config.ts": `export default { src: { roles: ${roles} } };\n`,
    });

    const structure = await loadStructure(project.root);

    return new Map(
      map(flattenStructure(structure.src!.root), (node) => {
        return [node.path, node] as const;
      }),
    );
  }

  function definers(unique: boolean) {
    return renderCodeRoles(
      config({
        strict: true,
        roles: [
          {
            name: "definers",
            file: "define*Config.ts",
            unique,
          },
        ],
      }),
    );
  }

  const twoDefiners = {
    "src/a/config/defineAConfig.ts": "",
    "src/a/config/defineBConfig.ts": "",
  };

  test("report one violation naming every file of a location", async () => {
    const nodes = await describeProject(definers(true), twoDefiners);

    expect(nodes.get("src/a/config")?.cardinality).toEqual([
      {
        role: "config/definers",
        reason: "unique",
        files: [
          "src/a/config/defineAConfig.ts",
          "src/a/config/defineBConfig.ts",
        ],
        globs: ["define*Config.ts"],
      },
    ]);
  });

  test("pass with one file, and with several when not unique", async () => {
    const single = await describeProject(definers(true), {
      "src/a/config/defineAConfig.ts": "",
    });

    const several = await describeProject(definers(false), twoDefiners);

    expect(single.get("src/a/config")?.cardinality).toBeUndefined();
    expect(several.get("src/a/config")?.cardinality).toBeUndefined();
  });

  test("count a directory role's files across its nested directories", async () => {
    const nodes = await describeProject(
      renderCodeRoles(helpers({ nesting: "any", unique: true })),
      {
        "src/a/helpers/x.ts": "",
        "src/a/helpers/deep/y.ts": "",
      },
    );

    expect(nodes.get("src/a/helpers")?.cardinality).toEqual([
      {
        role: "helpers",
        reason: "unique",
        files: ["src/a/helpers/deep/y.ts", "src/a/helpers/x.ts"],
        globs: ["**"],
      },
    ]);
  });
});

describe("required roles", () => {
  const readme = createRolePreset({
    name: "readme",
    file: "README.md",
  });

  const config = createRolePreset({ name: "config" });

  async function describeProject(
    options: string,
    sources: Readonly<Record<string, string>>,
  ) {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      ...sources,
      "engrenage.config.ts": `export default { src: ${options} };\n`,
    });

    const structure = await loadStructure(project.root);

    return new Map(
      map(flattenStructure(structure.src!.root), (node) => {
        return [node.path, node] as const;
      }),
    );
  }

  test("report a domain missing a required domain file role, unless it holds one or the role is inactive", async () => {
    const roles = renderCodeRoles(readme({ required: true, optIn: true }));

    const nodes = await describeProject(
      `{ roles: ${roles}, structure: { namespaces: { docs: { roles: { enable: ["readme"] } } } } }`,
      {
        "src/docs/missing/index.ts": "",
        "src/docs/held/index.ts": "",
        "src/docs/held/README.md": "",
        "src/other/index.ts": "",
      },
    );

    expect(nodes.get("src/docs/missing")?.cardinality).toEqual([
      {
        role: "readme",
        reason: "required",
        files: [],
        globs: ["README.md"],
      },
    ]);

    expect(nodes.get("src/docs/held")?.cardinality).toBeUndefined();
    expect(nodes.get("src/other")?.cardinality).toBeUndefined();
  });

  test("hold exactly one file when unique and required", async () => {
    const roles = renderCodeRoles(
      config({
        strict: true,
        roles: [
          {
            name: "definers",
            file: "define*Config.ts",
            unique: true,
            required: true,
          },
        ],
      }),
    );

    const nodes = await describeProject(`{ roles: ${roles} }`, {
      "src/two/index.ts": "",
      "src/two/config/defineAConfig.ts": "",
      "src/two/config/defineBConfig.ts": "",
      "src/none/index.ts": "",
      "src/none/config/sections.ts": "",
      "src/one/index.ts": "",
      "src/one/config/defineOneConfig.ts": "",
    });

    expect(nodes.get("src/two/config")?.cardinality).toEqual([
      {
        role: "config/definers",
        reason: "unique",
        files: [
          "src/two/config/defineAConfig.ts",
          "src/two/config/defineBConfig.ts",
        ],
        globs: ["define*Config.ts"],
      },
    ]);

    expect(nodes.get("src/none/config")?.cardinality).toEqual([
      {
        role: "config/definers",
        reason: "required",
        files: [],
        globs: ["define*Config.ts"],
      },
    ]);

    expect(nodes.get("src/one/config")?.cardinality).toBeUndefined();
  });
});
