import { mkdirSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import {
  components,
  createRolePreset,
  entry,
  testfixtures,
  testsetup,
} from "@auaust/engrenage/roles";
import {
  filter,
  find,
  first,
  flatMap,
  join,
  last,
  map,
  some,
  sort,
} from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const sourceRoles = renderCodeRoles(entry(), components());

const testsRoles = renderCodeRoles(testfixtures(), testsetup());

const files = {
  "package.json": '{ "name": "project", "type": "module" }',
  "src/entry.ts": "",
  "src/zone/top/index.ts": "",
  "src/zone/base/index.ts": "",
  "src/zone/mid/index.ts": "",
  "src/feature/index.ts": "",
  "src/feature/utils/a.ts": "",
  "src/feature/sub/index.ts": "",
  "src/feature/sub/entry.ts": "",
  "src/feature/sub/types/T.ts": "",
  "src/errors/index.ts": "",
  "src/types/index.ts": "",
  "src/group/one/index.ts": "",
  "src/mystery/a.ts": "",
  "src/ui/button/index.ts": "",
  "src/ui/button/components/Button.tsx": "",
};

function createProject(options: string, extra: Record<string, string> = {}) {
  const project = createTemporaryProject({
    ...files,
    ...extra,
    "engrenage.config.ts": `export default ${options};\n`,
  });

  mkdirSync(project.resolve("src/empty"));

  return project;
}

async function loadStructure(root: string) {
  const config = await loadConfig(root);

  return config.resolve("structure");
}

type StructureNode = NonNullable<
  Awaited<ReturnType<typeof loadStructure>>["src"]
>["root"];

function flatten(node: StructureNode): StructureNode[] {
  return [node, ...flatMap(node.children, flatten)];
}

async function describeSource(
  options: string,
  extra: Record<string, string> = {},
) {
  const config = await loadConfig(createProject(options, extra).root);

  const nodes = new Map(
    map(flatten((await config.resolve("structure")).src!.root), (node) => {
      return [node.path, node] as const;
    }),
  );

  return {
    structure: (await config.resolve("structure")).src!,
    nodes,
  };
}

const declaration = `{
  preset: "library",
  src: {
    roles: ${sourceRoles},
    structure: {
      layers: ["zone", "*"],
      namespaces: {
        zone: { layers: ["base", "*", "top"] },
        ui: { roles: { enable: ["components"] } },
      },
      domains: {
        errors: { purpose: "Error classes." },
      },
    },
    optOut: ["types"],
  },
}`;

describe("structure", () => {
  test("classifies every directory with its source under strict", async () => {
    const { structure, nodes } = await describeSource(declaration);

    const summary = record(
      map([...nodes], ([path, { kind, source }]) => {
        return [path, [kind, source]] as const;
      }),
    );

    expect(summary).toMatchObject({
      "src/zone": ["namespace", "config"],
      "src/zone/base": ["domain", "inferred"],
      "src/feature": ["domain", "inferred"],
      "src/feature/utils": ["role", "inferred"],
      "src/feature/sub": ["domain", "inferred"],
      "src/feature/sub/types": ["role", "inferred"],
      "src/errors": ["domain", "config"],
      "src/types": ["domain", "inferred"],
      "src/group": ["namespace", "inferred"],
      "src/group/one": ["domain", "inferred"],
      "src/ui": ["namespace", "config"],
      "src/ui/button/components": ["role", "inferred"],
      "src/mystery": ["unclassified", "inferred"],
    });

    expect(nodes.has("src/empty")).toBe(false);

    expect(map(structure.unclassified, ({ path }) => path)).toEqual([
      "src/mystery",
    ]);
  });

  test("reports declarations the walk never reaches", async () => {
    const { structure } = await describeSource(declaration, {
      "src/feature/utils/x/.domain.json": "{}",
    });

    expect(structure.unreached).toEqual([
      {
        path: "feature/utils/x",
        kind: "domain",
        config: false,
        files: ["src/feature/utils/x/.domain.json"],
      },
    ]);
  });

  test("reports a domain glob matching no node", async () => {
    const { structure } = await describeSource(
      declaration.replace(
        'zone: { layers: ["base", "*", "top"] },',
        'zone: { layers: ["base", "*", "top"], domains: { "none-*": {} } },',
      ),
    );

    expect(structure.unreached).toEqual([
      {
        path: "zone/none-*",
        kind: "domain",
        config: true,
        files: [],
      },
    ]);
  });

  test("reports no unreached declaration when every one is walked", async () => {
    const { structure } = await describeSource(declaration);

    expect(structure.unreached).toEqual([]);
  });

  test("attaches layers and domain metadata", async () => {
    const { nodes } = await describeSource(declaration);

    expect(
      map(["base", "mid", "top"], (name) => {
        return nodes.get(`src/zone/${name}`)?.layer;
      }),
    ).toEqual([0, 1, 2]);

    expect(nodes.get("src/zone")?.layer).toBe(0);
    expect(nodes.get("src/feature")).toMatchObject({ public: false });

    expect(nodes.get("src/feature/sub")).toMatchObject({
      public: true,
    });

    expect(nodes.get("src/errors")).toMatchObject({
      purpose: "Error classes.",
    });
  });

  test("attaches purposes to namespaces and catalogue roles", async () => {
    const { nodes } = await describeSource(
      declaration.replace(
        "ui: {",
        'ui: { purpose: "Interface.", relation: "isolated",',
      ),
    );

    expect(nodes.get("src/ui")).toMatchObject({
      purpose: "Interface.",
      relation: "isolated",
    });

    expect(nodes.get("src/feature/utils")?.purpose).toBe(
      "Confined functions, one per module.",
    );
  });

  test("resolves namespaces and sub-domains declared under a domain", async () => {
    const { nodes } = await describeSource(
      `{
        preset: "library",
        src: {
          roles: ${sourceRoles},
          structure: {
            domains: {
              feature: {
                purpose: "The feature.",
                namespaces: { parts: { purpose: "Its parts.", layers: ["low", "*"] } },
                domains: { sub: { purpose: "Its sub-domain.", specifier: "./subfeature" } },
              },
            },
          },
        },
      }`,
      {
        "src/feature/parts/low/index.ts": "",
        "src/feature/parts/high/index.ts": "",
      },
    );

    expect(nodes.get("src/feature")).toMatchObject({
      kind: "domain",
      source: "config",
      purpose: "The feature.",
    });

    expect(nodes.get("src/feature/parts")).toMatchObject({
      kind: "namespace",
      source: "config",
      purpose: "Its parts.",
    });

    expect(
      map(["low", "high"], (name) => {
        return nodes.get(`src/feature/parts/${name}`)?.layer;
      }),
    ).toEqual([0, 1]);

    expect(nodes.get("src/feature/sub")).toMatchObject({
      kind: "domain",
      source: "config",
      purpose: "Its sub-domain.",
      contributed: { specifier: "./subfeature" },
    });
  });

  test("adds the metadata of a glob under a namespace to its domains only", async () => {
    const { nodes } = await describeSource(
      declaration.replace(
        'zone: { layers: ["base", "*", "top"] },',
        'zone: { layers: ["base", "*", "top"], domains: { "*": { purpose: "A zone domain." } } },',
      ),
    );

    expect(nodes.get("src/zone/base")).toMatchObject({
      kind: "domain",
      source: "inferred",
      purpose: "A zone domain.",
    });

    expect(nodes.get("src/feature")?.purpose).toBeUndefined();
  });

  test("reads metadata files beside the directories they describe", async () => {
    const { nodes } = await describeSource(declaration, {
      "src/feature/.domain.json": '{ "purpose": "The feature." }',
      "src/group/.namespace.json": '{ "layers": ["one", "*"] }',
    });

    expect(nodes.get("src/feature")).toMatchObject({
      kind: "domain",
      source: "metadata",
      purpose: "The feature.",
    });

    expect(nodes.get("src/feature")?.strays).toBeUndefined();

    expect(nodes.get("src/group")).toMatchObject({
      kind: "namespace",
      source: "metadata",
      layers: ["one", "*"],
    });
  });

  test("reads the root namespace from its `.namespace.json` beside an `.environment.json`", async () => {
    const { structure } = await describeSource(declaration, {
      "src/.environment.json": '{ "environment": "src" }',
      "src/.namespace.json": '{ "kind": "src", "layers": ["*", "zone"] }',
    });

    expect(structure.root).toMatchObject({ layers: ["*", "zone"] });
  });

  test("lets a domain file override the fields of a matching config glob", async () => {
    const { nodes } = await describeSource(
      declaration.replace(
        'zone: { layers: ["base", "*", "top"] },',
        'zone: { layers: ["base", "*", "top"], domains: { "*": { specifier: "./zoned" } } },',
      ),
      { "src/zone/base/.domain.json": '{ "purpose": "The base." }' },
    );

    expect(nodes.get("src/zone/base")).toMatchObject({
      purpose: "The base.",
      contributed: { specifier: "./zoned" },
    });
  });

  test("reports a role a domain file lists in its publicRoles that the environment lacks, dropping it", async () => {
    const { structure, nodes } = await describeSource(declaration, {
      "src/feature/.domain.json": '{ "publicRoles": ["utils", "missing"] }',
    });

    expect(
      filter(structure.diagnostics, ({ code }) => {
        return code === "unknown-public-role";
      }),
    ).toMatchObject([
      {
        severity: "error",
        blocking: true,
        files: ["src/feature/.domain.json"],
      },
    ]);

    expect(nodes.get("src/feature")?.publicRoles).toEqual(["utils"]);
  });

  test("reports a domain declared `public: false` beside its entry file, keeping it private", async () => {
    const { structure, nodes } = await describeSource(declaration, {
      "src/feature/sub/.domain.json": '{ "public": false }',
    });

    expect(
      filter(structure.diagnostics, ({ code }) => {
        return code === "private-domain-entry";
      }),
    ).toMatchObject([
      {
        severity: "error",
        blocking: true,
        files: ["src/feature/sub/entry.ts"],
      },
    ]);

    expect(nodes.get("src/feature/sub")?.public).toBe(false);
  });

  test("reports a field set by both the config input and a metadata file, keeping the metadata's", async () => {
    const { structure, nodes } = await describeSource(declaration, {
      "src/errors/.domain.json": '{ "purpose": "Errors." }',
    });

    const conflicts = filter(structure.diagnostics, ({ code }) => {
      return code === "config-metafile-conflict";
    });

    expect(conflicts).toMatchObject([
      {
        severity: "error",
        blocking: true,
        files: ["src/errors/.domain.json"],
        config: {
          origin: { kind: "statement" },
        },
      },
    ]);

    expect(last(conflicts[0]?.config?.path)).toBe("purpose");
    expect(nodes.get("src/errors")?.purpose).toBe("Errors.");
  });

  test("fails on a name declared as a namespace and as a domain of one node", async () => {
    await expect(
      describeSource(
        "{ src: { structure: { namespaces: { zone: { namespaces: { base: {} }, domains: { base: {} } } } } } }",
      ),
    ).rejects.toThrow(
      "zone/base is declared as a namespace and as a domain in the src environment",
    );
  });

  test("counts unclassified directories as domains under loose", async () => {
    const { structure, nodes } = await describeSource(
      declaration.replace("optOut:", 'strictness: "loose", optOut:'),
    );

    expect(nodes.get("src/mystery")).toMatchObject({
      kind: "domain",
    });

    expect(structure.unclassified).toEqual([]);
  });

  test("enables opt-in roles only inside the namespace that declares them", async () => {
    const { nodes } = await describeSource(
      declaration.replace(
        'ui: { roles: { enable: ["components"] } },',
        "ui: {},",
      ),
    );

    expect(nodes.get("src/ui/button/components")).toMatchObject({
      kind: "unclassified",
    });
  });

  test('classifies every child of a `children: "domains"` namespace as a domain', async () => {
    const extra = { "src/ui/bare/utils/isString.ts": "" };

    const declared = await describeSource(
      declaration.replace("ui: {", 'ui: { children: "domains",'),
      extra,
    );

    expect(declared.nodes.get("src/ui")).toMatchObject({
      kind: "namespace",
      childKind: "domains",
    });

    expect(declared.nodes.get("src/ui/bare")).toMatchObject({
      kind: "domain",
      source: "config",
    });

    const { nodes } = await describeSource(declaration, extra);

    expect(nodes.get("src/ui/bare")).toMatchObject({
      kind: "unclassified",
    });

    const fromMetadata = await describeSource(declaration, {
      "src/group/.namespace.json": '{ "children": "domains" }',
      "src/group/bare/utils/isString.ts": "",
    });

    expect(fromMetadata.nodes.get("src/group")).toMatchObject({
      kind: "namespace",
      childKind: "domains",
      source: "metadata",
    });

    expect(fromMetadata.nodes.get("src/group/bare")).toMatchObject({
      kind: "domain",
      source: "metadata",
    });
  });

  test("reads role-named directories as domains and namespaces without roles", async () => {
    const { nodes } = await describeSource(`{ src: { omitRoles: ["utils"] } }`);

    expect(nodes.get("src/feature/utils")).toMatchObject({
      kind: "unclassified",
    });
  });

  test("never walks the project root as an environment directory", async () => {
    const project = createProject("{}");

    const config = await loadConfig(project.root);

    expect((await config.resolve("structure")).tooling?.root.children).toEqual(
      [],
    );
  });

  test.each([
    ["one error under strict", declaration, ["src/mystery"]],
    [
      "no error under loose",
      declaration.replace("optOut:", 'strictness: "loose", optOut:'),
      [],
    ],
  ] as const)(
    "reports %s on an unclassified directory",
    async (_verdict, options, paths) => {
      const { structure } = await describeSource(options);

      const unclassified = filter(structure.diagnostics, ({ code }) => {
        return code === "unclassified";
      });

      expect(
        map(unclassified, ({ severity, path }) => [severity, path]),
      ).toEqual(map(paths, (path) => ["error", path]));
    },
  );

  test("warns on an environment root and a domain without purpose", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/index.ts": "",
      "src/feature/index.ts": "",
      "engrenage.config.ts": 'export default { src: { strictness: "loose" } };\n',
    });

    const { src } = await loadStructure(project.root);

    expect(src?.diagnostics).toEqual([
      {
        severity: "warning",
        code: "missing-purpose",
        message: "has no purpose: set one on its environment's `structure`.",
        namespace: "src",
        path: "src",
        files: [],
      },
      {
        severity: "warning",
        code: "missing-purpose",
        message: "has no purpose: set one on its `domains` entry.",
        namespace: "src",
        path: "src/feature",
        files: [],
      },
    ]);
  });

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
          map(flatten(structure.root), (node) => [node.path, node] as const),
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
        map(flatten(structure.tests!.root), (node) => {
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

      const mirrored = find(flatten(structure.tests!.root), ({ path }) => {
        return path === "tests/src/a";
      });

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
});

describe("files outside any role", () => {
  async function listUnclassifiedFiles(
    extra: Record<string, string>,
    strictness = "strict",
  ) {
    const { structure } = await describeSource(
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
        "package.json": files["package.json"],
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
      createProject(`{ src: { roles: ${sourceRoles} } }`, {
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
      createProject(`{ src: { roles: ${sourceRoles} } }`, {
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

describe("tooling structure", () => {
  test("walks tooling/ into the tooling tree and leaves other root directories unwalked", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "tooling/eslint/index.ts": "",
      "other/stray.ts": "",
    });

    const structure = await loadStructure(project.root);

    const names = map(structure.tooling?.root.children, ({ name }) => name);

    expect(names).toEqual(["eslint"]);

    expect(first(structure.tooling?.root.children)?.kind).toBe("domain");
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
      map(flatten((await config.resolve("structure")).src!.root), (node) => {
        return [node.path, node] as const;
      }),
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
      map(flatten(structure.src!.root), (node) => [node.path, node] as const),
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
      map(flatten(structure.src!.root), (node) => [node.path, node] as const),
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

describe("layouts", () => {
  const sections = createRolePreset({
    name: "sections",
    purpose: "Theme sections.",
  });

  const layout = {
    nature: "static",
    name: "theme",
    entries: {
      sections: { role: "sections" },
      layout: { required: true },
    },
  };

  test("a contributed static layout, selected by name, classifies its entries and reports the rest", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": join(
        [
          "export default {",
          `  scripts: { layout: "theme", roles: ${renderCodeRoles(sections())} },`,
          "  extensions: [{",
          '    name: "fixture",',
          `    contributes: { layouts: [{ name: "theme", load: () => Promise.resolve(${JSON.stringify(layout)}) }] },`,
          "  }],",
          "};",
        ],
        "\n",
      ),
      "scripts/sections/a.ts": "",
      "scripts/widgets/b.ts": "",
    });

    const structure = await loadStructure(project.root);

    const children = record(
      map(structure.scripts!.root.children, (child) => {
        return [child.name, child.kind] as const;
      }),
    );

    expect(children).toEqual({ sections: "role", widgets: "unclassified" });

    const codes = map(structure.scripts!.diagnostics, ({ code }) => code);

    expect(codes).toEqual(
      expect.arrayContaining(["unlisted-layout-entry", "missing-layout-entry"]),
    );
  });
});

describe("namespaces spanning several directories", () => {
  function createInterscriptProject(
    structure: string,
    extra: Record<string, string> = {},
  ) {
    return createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default { preset: "library", src: { dirs: ["src", "admin", "storefront"], roles: ${sourceRoles}, structure: ${structure} } };\n`,
      "src/.namespace.json": '{ "layers": ["shopify", "*"] }',
      "src/shopify/index.ts": "",
      "src/core/index.ts": "",
      "admin/.namespace.json": '{ "purpose": "The App Home UI.", "layers": ["*", "ui"] }',
      "admin/entry.ts": "",
      "admin/ui/index.ts": "",
      "admin/ui/entry.ts": "",
      "storefront/cart/index.ts": "",
      ...extra,
    });
  }

  test("hold one directory node per directory, each described by its own metafile, under config keys applying in every directory", async () => {
    const project = createInterscriptProject(
      '{ purpose: "The app.", domains: { ui: { purpose: "The UI." }, shopify: { purpose: "Shopify." } } }',
    );

    const { src } = await loadStructure(project.root);

    expect(src!.root).toMatchObject({
      kind: "namespace",
      purpose: "The app.",
    });

    expect(src!.root.children).toMatchObject([
      {
        path: "src",
        name: "src",
        kind: "directory",
        source: "metadata",
        layers: ["shopify", "*"],
        children: [{ path: "src/core" }, { path: "src/shopify" }],
      },
      {
        path: "admin",
        name: "admin",
        kind: "directory",
        purpose: "The App Home UI.",
        layers: ["*", "ui"],
        roleFiles: {
          entrypoint: ["admin/entry.ts"],
        },
        children: [
          {
            path: "admin/ui",
            public: true,
            purpose: "The UI.",
          },
        ],
      },
      {
        path: "storefront",
        name: "storefront",
        kind: "directory",
        source: "inferred",
        children: [{ path: "storefront/cart" }],
      },
    ]);

    const [sourceDirectory] = src!.root.children;

    expect(sourceDirectory?.children[1]).toMatchObject({
      purpose: "Shopify.",
      layer: 0,
    });

    expect(src!.root.roleFiles).toBeUndefined();

    expect(src!.unreached).toEqual([]);

    expect(
      filter(src!.diagnostics, ({ code }) => startsWith(code, "metafile-")),
    ).toEqual([]);
  });

  test("fail on `children` set on the namespace root", async () => {
    const project = createInterscriptProject('{ children: "domains" }');

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return code === "directories-root-children";
      }),
    ).toMatchObject([
      {
        blocking: true,
        config: { path: ["src", "structure", "children"] },
      },
    ]);

    expect(src!.root.childKind).toBeUndefined();
  });

  test("order directories by root `layers`, failing on an entry naming no directory", async () => {
    const project = createInterscriptProject(
      '{ layers: ["src", "*", "shop"] }',
    );

    const { src } = await loadStructure(project.root);

    expect(src!.root.children).toMatchObject([
      { path: "src", layer: 0 },
      { path: "admin", layer: 1 },
      { path: "storefront", layer: 1 },
    ]);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return code === "unknown-directory-layer";
      }),
    ).toMatchObject([
      {
        blocking: true,
        message: expect.stringContaining("naming shop,"),
        config: { path: ["src", "structure", "layers"] },
      },
    ]);
  });

  test("fail on a domain path or a root role directory held in two unqualified directories, naming both at the topmost one", async () => {
    const project = createInterscriptProject("{}", {
      "src/cart/index.ts": "",
      "admin/cart/index.ts": "",
      "admin/cart/line/index.ts": "",
      "storefront/cart/line/index.ts": "",
      "admin/components/Panel.tsx": "",
      "src/components/Button.tsx": "",
      "storefront/.namespace.json": '{ "qualified": true }',
      "storefront/components/Cart.tsx": "",
      "src/index.html": "",
      "admin/index.html": "",
    });

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ code }) => code === "shared-structure-path"),
    ).toMatchObject([
      {
        blocking: true,
        path: "src/cart",
        files: ["src/cart", "admin/cart"],
      },
      {
        blocking: true,
        path: "src/components",
        files: ["src/components", "admin/components"],
        message: expect.stringContaining("qualified"),
      },
    ]);
  });

  test("address the members of a qualified directory under its name, in identities, config keys and export subpaths", async () => {
    const project = createInterscriptProject(
      '{ namespaces: { admin: { domains: { ui: { purpose: "The admin UI." } } } } }',
      {
        "admin/.namespace.json": '{ "qualified": true, "layers": ["*", "ui"] }',
        "storefront/.namespace.json": '{ "qualified": true }',
        "storefront/ui/index.ts": "",
        "storefront/ui/entry.ts": "",
      },
    );

    const { src } = await loadStructure(project.root);

    expect(src!.root.children).toMatchObject([
      { path: "src" },
      { path: "admin", qualified: true },
      { path: "storefront", qualified: true },
    ]);

    expect(first(src!.root.children)).not.toHaveProperty("qualified");

    expect(
      find(flatten(src!.root), ({ path }) => path === "admin/ui"),
    ).toMatchObject({ purpose: "The admin UI." });

    expect(src!.entries).toMatchObject({
      "./admin/ui": "admin/ui/entry.ts",
      "./storefront/ui": "storefront/ui/entry.ts",
    });

    expect(src!.unreached).toEqual([]);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return (
          code === "shared-structure-path" ||
          code === "qualified-address-collision"
        );
      }),
    ).toEqual([]);
  });

  test("fail on a member addressed like a qualified directory, naming both", async () => {
    const project = createInterscriptProject("{}", {
      "storefront/.namespace.json": '{ "qualified": true }',
      "src/storefront/index.ts": "",
      "src/storefront/cart/index.ts": "",
    });

    const { src } = await loadStructure(project.root);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return (
          code === "shared-structure-path" ||
          code === "qualified-address-collision"
        );
      }),
    ).toMatchObject([
      {
        code: "qualified-address-collision",
        blocking: true,
        path: "src/storefront",
        files: ["src/storefront", "storefront"],
      },
    ]);
  });

  test("walk a directory re-entered below another environment's placement as its own node, failing on one nested with no placement between", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "engrenage.config.ts": `export default { preset: "library", environments: { web: { preset: "src", dirs: ["src/web"] } }, src: { dirs: ["src", "src/web/legacy", "src/inner"], roles: ${sourceRoles} } };\n`,
      "src/core/index.ts": "",
      "src/inner/feature/index.ts": "",
      "src/web/app.ts": "",
      "src/web/legacy/old/index.ts": "",
    });

    const { src } = await loadStructure(project.root);

    expect(src!.root.children).toMatchObject([
      {
        path: "src",
        children: [{ path: "src/core" }],
      },
      {
        path: "src/web/legacy",
        kind: "directory",
        children: [{ path: "src/web/legacy/old" }],
      },
      {
        path: "src/inner",
        children: [{ path: "src/inner/feature" }],
      },
    ]);

    expect(
      filter(src!.diagnostics, ({ code }) => {
        return code === "nested-namespace-directory";
      }),
    ).toMatchObject([
      {
        blocking: true,
        path: "src/inner",
        message: expect.stringMatching(/^src\/inner lies inside src,/),
      },
    ]);
  });

  describe("tests mirror", () => {
    async function describeTests(
      config: string,
      files: Record<string, string>,
    ) {
      const project = createTemporaryProject({
        ...files,
        "package.json": '{ "name": "project", "type": "module" }',
        "engrenage.config.ts": `export default { preset: "library", ${config}, tests: { mirror: true, roles: ${testsRoles} } };\n`,
      });

      const structure = await loadStructure(project.root);

      return {
        tests: structure.tests!,
        nodes: new Map(
          map(flatten(structure.tests!.root), (node) => {
            return [node.path, node] as const;
          }),
        ),
      };
    }

    test("mirror each directory under its own name as root key", async () => {
      const { tests, nodes } = await describeTests(
        `src: { dirs: ["src", "admin", "storefront"], roles: ${sourceRoles}, structure: { layers: ["src", "*"], domains: { ui: { public: true } } } }`,
        {
          "src/core/index.ts": "",
          "admin/ui/index.ts": "",
          "storefront/cart/index.ts": "",
          "tests/src/core/a.test.ts": "",
          "tests/src/ui/b.test.ts": "",
          "tests/admin/ui/c.test.ts": "",
          "tests/storefront/cart/d.test.ts": "",
        },
      );

      expect(nodes.get("tests/admin/ui")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "admin/ui" },
      });

      expect(nodes.get("tests/storefront")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "storefront" },
      });

      expect(nodes.get("tests/src/core")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "src/core" },
      });

      expect(
        map(tests.unclassified, ({ path, reason }) => [path, reason]),
      ).toEqual([["tests/src/ui", "missing counterpart"]]);
    });

    test("mirror a nested directory under its full name, the longest matching name winning", async () => {
      const { tests, nodes } = await describeTests(
        `environments: { web: { preset: "src", dirs: ["src/web"] } }, src: { dirs: ["src", "src/web/legacy"], roles: ${sourceRoles} }`,
        {
          "src/core/index.ts": "",
          "src/web/app.ts": "",
          "src/web/legacy/old/index.ts": "",
          "tests/src/core/a.test.ts": "",
          "tests/src/web/legacy/old/b.test.ts": "",
        },
      );

      expect(nodes.get("tests/src/web/legacy/old")).toMatchObject({
        kind: "mirror",
        mirror: { namespace: "src", path: "src/web/legacy/old" },
      });

      expect(tests.unclassified).toEqual([]);
    });

    test("fail on a directory named like another namespace, naming both", async () => {
      const { tests } = await describeTests(
        `src: { dirs: ["src", "scripts"], roles: ${sourceRoles} }, scripts: { dirs: ["maintenance"] }`,
        {
          "src/core/index.ts": "",
          "scripts/ui/index.ts": "",
          "maintenance/feature/index.ts": "",
          "tests/scripts/ui/a.test.ts": "",
        },
      );

      expect(
        filter(tests.diagnostics, ({ code }) => {
          return code === "shared-tests-root-key";
        }),
      ).toMatchObject([
        {
          blocking: true,
          message: expect.stringContaining(
            "names the scripts directory of the src namespace and the scripts namespace",
          ),
          files: ["scripts", "maintenance"],
        },
      ]);
    });
  });
});
