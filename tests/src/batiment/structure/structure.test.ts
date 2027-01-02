import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { components, createRolePreset, entry } from "@auaust/engrenage/roles";
import { filter, first, join, last, map } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";

import { createStructureProject } from "#tests/helpers/createStructureProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { describeStructure } from "#tests/helpers/describeStructure.ts";
import { loadStructure } from "#tests/helpers/loadStructure.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const sourceRoles = renderCodeRoles(entry(), components());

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
    const { structure, nodes } = await describeStructure(declaration);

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
    const { structure } = await describeStructure(declaration, {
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
    const { structure } = await describeStructure(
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
    const { structure } = await describeStructure(declaration);

    expect(structure.unreached).toEqual([]);
  });

  test("attaches layers and domain metadata", async () => {
    const { nodes } = await describeStructure(declaration);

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
    const { nodes } = await describeStructure(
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
    const { nodes } = await describeStructure(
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
    const { nodes } = await describeStructure(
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
    const { nodes } = await describeStructure(declaration, {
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
    const { structure } = await describeStructure(declaration, {
      "src/.environment.json": '{ "environment": "src" }',
      "src/.namespace.json": '{ "kind": "src", "layers": ["*", "zone"] }',
    });

    expect(structure.root).toMatchObject({ layers: ["*", "zone"] });
  });

  test("lets a domain file override the fields of a matching config glob", async () => {
    const { nodes } = await describeStructure(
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
    const { structure, nodes } = await describeStructure(declaration, {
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
    const { structure, nodes } = await describeStructure(declaration, {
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
    const { structure, nodes } = await describeStructure(declaration, {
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
      describeStructure(
        "{ src: { structure: { namespaces: { zone: { namespaces: { base: {} }, domains: { base: {} } } } } } }",
      ),
    ).rejects.toThrow(
      "zone/base is declared as a namespace and as a domain in the src environment",
    );
  });

  test("counts unclassified directories as domains under loose", async () => {
    const { structure, nodes } = await describeStructure(
      declaration.replace("optOut:", 'strictness: "loose", optOut:'),
    );

    expect(nodes.get("src/mystery")).toMatchObject({
      kind: "domain",
    });

    expect(structure.unclassified).toEqual([]);
  });

  test("enables opt-in roles only inside the namespace that declares them", async () => {
    const { nodes } = await describeStructure(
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

    const declared = await describeStructure(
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

    const { nodes } = await describeStructure(declaration, extra);

    expect(nodes.get("src/ui/bare")).toMatchObject({
      kind: "unclassified",
    });

    const fromMetadata = await describeStructure(declaration, {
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
    const {
      nodes,
    } = await describeStructure(`{ src: { omitRoles: ["utils"] } }`);

    expect(nodes.get("src/feature/utils")).toMatchObject({
      kind: "unclassified",
    });
  });

  test("never walks the project root as an environment directory", async () => {
    const project = createStructureProject("{}");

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
      const { structure } = await describeStructure(options);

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
