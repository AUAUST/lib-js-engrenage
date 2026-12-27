import { describe, expect, test } from "vitest";

import { loadConfig } from "@auaust/engrenage/extensions";
import { createRolePreset, entry } from "@auaust/engrenage/roles";
import { assemble, filter, sort } from "@auaust/toolkit/array";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { renderCodeRoles } from "#tests/helpers/renderCodeRoles.ts";

const files = {
  "package.json": '{ "name": "project", "type": "module" }',
  "src/tools/alpha/index.ts": "",
  "src/tools/alpha/entry.ts": "",
  "src/tools/beta/index.ts": "",
  "src/tools/beta/entry.ts": "",
  "src/tools/beta/inner/index.ts": "",
  "src/project/model/index.ts": "",
  "src/project/model/entry.ts": "",
  "src/hidden/index.ts": "",
};

const rootEntry = { "src/entry.ts": "" };

async function loadSource(
  source: string,
  extra: Record<string, string> = {},
  roles = renderCodeRoles(entry()),
  structure = "{}",
) {
  const project = createTemporaryProject({
    ...files,
    ...extra,
    "engrenage.config.ts": `export default { preset: "library", structure: ${structure}, src: { roles: ${roles}, ...${source} } };\n`,
  });

  return loadConfig(project.root);
}

async function exposed(...args: Parameters<typeof loadSource>) {
  const config = await loadSource(...args);

  return config.resolve("src.exports");
}

async function sharedSpecifiers(...args: Parameters<typeof loadSource>) {
  const config = await loadSource(...args);

  const { src } = await config.resolve("structure");

  return filter(src?.diagnostics ?? [], ({ code }) => {
    return code === "shared-specifier";
  });
}

function barrelRole(subpath: boolean | "root" = true) {
  return createRolePreset({
    name: "models",
    index: true,
    public: true,
    subpath,
  })();
}

describe("domain entries", () => {
  test("a domain holding an entry exposes it by its path without namespaces, one without nothing", async () => {
    expect(
      await exposed(`{
        structure: { namespaces: { tools: {}, project: {} } },
      }`),
    ).toEqual({
      "./alpha": "src/tools/alpha/entry.ts",
      "./beta": "src/tools/beta/entry.ts",
      "./model": "src/project/model/entry.ts",
    });
  });

  test("the entry role's file names the entry of a domain", async () => {
    expect(
      await exposed(
        `{ structure: { namespaces: { tools: {}, project: {} } } }`,
        { "src/tools/beta/exports.ts": "" },
        renderCodeRoles(entry({ purpose: "Entry.", file: ["exports.ts"] })),
      ),
    ).toEqual({ "./beta": "src/tools/beta/exports.ts" });
  });

  test("a declared specifier replaces the derived one", async () => {
    expect(
      await exposed(`{
        structure: {
          namespaces: { tools: { domains: { alpha: { specifier: "./first" } } } },
        },
      }`),
    ).toMatchObject({ "./first": "src/tools/alpha/entry.ts" });
  });

  test("a public domain's declared exports sit under its specifier", async () => {
    expect(
      await exposed(`{ structure: { namespaces: { tools: {} } } }`, {
        "src/tools/alpha/.domain.json": '{ "specifier": "first", "exports": { "config": "alpha.config.ts" } }',
        "src/tools/alpha/alpha.config.ts": "",
      }),
    ).toMatchObject({
      "./first": "src/tools/alpha/entry.ts",
      "./first/config": "src/tools/alpha/alpha.config.ts",
    });
  });

  test("a non-public domain declaring exports reports a blocking diagnostic and exposes none", async () => {
    const extra = {
      "src/hidden/.domain.json": '{ "exports": { "config": "a.config.ts" } }',
      "src/hidden/a.config.ts": "",
    };

    const config = await loadSource("{}", extra);

    const { src } = await config.resolve("structure");

    expect(
      filter(src?.diagnostics ?? [], ({ code }) => {
        return code === "private-domain-exports";
      }),
    ).toMatchObject([
      {
        severity: "error",
        blocking: true,
        files: ["src/hidden/.domain.json"],
      },
    ]);

    expect(await config.resolve("src.exports")).not.toHaveProperty(
      "./hidden/config",
    );
  });

  test("two public domains with one specifier report a blocking diagnostic, the first kept", async () => {
    const source = `{
      structure: {
        namespaces: {
          tools: {
            domains: {
              alpha: { specifier: "./same" },
              beta: { specifier: "./same" },
            },
          },
        },
      },
    }`;

    const [diagnostic, ...others] = await sharedSpecifiers(source);

    expect(others).toEqual([]);

    expect(diagnostic).toMatchObject({
      severity: "error",
      blocking: true,
      files: ["src/tools/alpha/entry.ts", "src/tools/beta/entry.ts"],
    });

    expect(diagnostic?.message).toContain("share the specifier './same'");

    expect(await exposed(source)).toMatchObject({
      "./same": "src/tools/alpha/entry.ts",
    });
  });

  test("a subpath both derived from a public domain and listed in src.exports fails", async () => {
    await expect(
      exposed(`{
        structure: { namespaces: { tools: {} } },
        exports: { "./alpha": "src/hidden/index.ts" },
      }`),
    ).rejects.toThrow("Subpath './alpha' is exposed by src.exports");
  });

  test("a subpath role exposes each of its files in a public domain only", async () => {
    expect(
      await exposed(
        `{ structure: { namespaces: { tools: {}, project: {} } } }`,
        {
          "src/tools/alpha/constants.ts": "",
          "src/hidden/constants.ts": "",
        },
      ),
    ).toEqual({
      "./alpha": "src/tools/alpha/entry.ts",
      "./alpha/constants": "src/tools/alpha/constants.ts",
      "./beta": "src/tools/beta/entry.ts",
      "./model": "src/project/model/entry.ts",
    });
  });

  test("a src.exports line naming a role subpath fails naming both files", async () => {
    await expect(
      exposed(
        `{
          structure: { namespaces: { tools: {} } },
          exports: { "./alpha/constants": "src/hidden/index.ts" },
        }`,
        { "src/tools/alpha/constants.ts": "" },
      ),
    ).rejects.toThrow(
      "Subpath './alpha/constants' is exposed by src.exports, as src/hidden/index.ts, and by src/tools/alpha/constants.ts",
    );
  });

  test("a subpath role with an index exposes its barrel", async () => {
    expect(
      await exposed(
        `{ structure: { namespaces: { tools: {}, project: {} } } }`,
        { "src/models/index.ts": "" },
        renderCodeRoles(entry(), barrelRole()),
      ),
    ).toMatchObject({ "./models": "src/models/index.ts" });
  });

  test("a subpath directory role without an index fails naming the role", async () => {
    await expect(
      exposed(
        "{}",
        {},
        renderCodeRoles(
          entry(),
          createRolePreset({
            name: "shapes",
            public: true,
            subpath: true,
          })(),
        ),
      ),
    ).rejects.toThrow("The role shapes sets `subpath` without");
  });

  test("a src.exports line naming a role barrel subpath fails naming both", async () => {
    await expect(
      exposed(
        `{ exports: { "./models": "src/hidden/index.ts" } }`,
        { "src/models/index.ts": "" },
        renderCodeRoles(entry(), barrelRole()),
      ),
    ).rejects.toThrow(
      "Subpath './models' is exposed by src.exports, as src/hidden/index.ts, and by src/models/index.ts",
    );
  });

  test("a root subpath role exposes its barrel at the environment root only", async () => {
    const found = await exposed(
      `{ structure: { domains: { d: { public: true } } } }`,
      {
        "src/models/index.ts": "",
        "src/d/index.ts": "",
        "src/d/entry.ts": "",
        "src/d/models/index.ts": "",
      },
      renderCodeRoles(entry(), barrelRole("root")),
    );

    expect(found).toMatchObject({
      "./d": "src/d/entry.ts",
      "./models": "src/models/index.ts",
    });

    expect(found).not.toHaveProperty(["./d/models"]);
  });

  test("a root index role exposes its root barrel only", async () => {
    const found = await exposed(
      `{ structure: { domains: { d: { public: true } } } }`,
      {
        "src/models/index.ts": "",
        "src/d/index.ts": "",
        "src/d/entry.ts": "",
        "src/d/models/shape.ts": "",
      },
      renderCodeRoles(
        entry(),
        createRolePreset({
          name: "models",
          index: "root",
          public: true,
          collected: true,
          subpath: "root",
        })(),
      ),
    );

    expect(found).toMatchObject({ "./models": "src/models/index.ts" });

    expect(found).not.toHaveProperty(["./d/models"]);
  });

  test("a subpath file role exposes its file at the environment root", async () => {
    expect(await exposed("{}", { "src/constants.ts": "" })).toMatchObject({
      "./constants": "src/constants.ts",
    });
  });

  test("a root subpath role that is not public fails naming the role", async () => {
    await expect(
      exposed(
        "{}",
        {},
        renderCodeRoles(
          entry(),
          createRolePreset({
            name: "models",
            index: true,
            subpath: "root",
          })(),
        ),
      ),
    ).rejects.toThrow("The role models sets `subpath` but is not public");
  });

  test("the environment root's entry is exposed as the package root without a src.exports line", async () => {
    expect(await exposed("{}", rootEntry)).toMatchObject({
      ".": "src/entry.ts",
    });
  });

  test("a src.exports line naming the package root beside the root entry fails", async () => {
    await expect(
      exposed(`{ exports: { ".": "src/hidden/index.ts" } }`, rootEntry),
    ).rejects.toThrow(
      "Subpath '.' is exposed by src.exports, as src/hidden/index.ts, and by src/entry.ts",
    );
  });

  test("an environment root without an entry exposes no package root", async () => {
    expect(
      await exposed(`{ structure: { namespaces: { tools: {} } } }`),
    ).not.toHaveProperty(["."]);
  });

  test("structure.internals exposes every domain's index under /internals unless the domain opts out", async () => {
    expect(
      await exposed(
        `{
          structure: {
            namespaces: {
              tools: {},
              project: { domains: { model: { internals: false } } },
            },
          },
        }`,
        {},
        renderCodeRoles(entry()),
        "{ internals: true }",
      ),
    ).toEqual({
      "./alpha": "src/tools/alpha/entry.ts",
      "./alpha/internals": "src/tools/alpha/index.ts",
      "./beta": "src/tools/beta/entry.ts",
      "./beta/internals": "src/tools/beta/index.ts",
      "./beta/inner/internals": "src/tools/beta/inner/index.ts",
      "./model": "src/project/model/entry.ts",
      "./hidden/internals": "src/hidden/index.ts",
    });
  });

  test("an /internals subpath colliding with a declared specifier reports both domains", async () => {
    const [diagnostic] = await sharedSpecifiers(
      `{
        structure: {
          namespaces: {
            tools: { domains: { beta: { specifier: "./alpha/internals" } } },
          },
        },
      }`,
      {},
      renderCodeRoles(entry()),
      "{ internals: true }",
    );

    expect(sort(assemble(diagnostic?.files))).toEqual([
      "src/tools/alpha/index.ts",
      "src/tools/beta/entry.ts",
    ]);
  });
});

describe("internal specifiers", () => {
  test("@auaust/engrenage/project/structure resolves in neither mode", () => {
    expect(() => {
      import.meta.resolve("@auaust/engrenage/project/structure");
    }).toThrow();
  });
});
