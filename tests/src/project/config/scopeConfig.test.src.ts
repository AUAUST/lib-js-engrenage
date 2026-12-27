import { describe, expect, test } from "vitest";

import { filter, includes, map, toSorted } from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type { RawConfig } from "#project/config/types";

const installed = {
  name: "installed-fixture",
  when: { installed: "theme-only" },
};

const presetGated = {
  name: "preset-fixture",
  when: {
    preset: "library",
  },
  owns: {
    slots: {
      "test.entries": {},
    },
  },
  contributes: {
    "test.entries": [{ name: "preset-entry" }],
  },
};

const presetInstalled = {
  name: "preset-installed-fixture",
  when: { preset: "library", installed: "theme-only" },
};

function loadProject({
  input = {},
  metafile = {},
  dependencies = {},
}: {
  input?: RawConfig;
  metafile?: RawConfig;
  dependencies?: Readonly<Record<string, string>>;
}) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "root", type: "module" }),
    "theme/package.json": JSON.stringify({
      name: "theme",
      type: "module",
      dependencies,
    }),
    "theme/.workspace.json": JSON.stringify(metafile),
    "theme/src/index.ts": "export {};\n",
  });

  return createProjectConfig({
    root: project.root,
    raw: {
      extensions: [installed, presetGated, presetInstalled],
      ...input,
      workspaces: {
        globs: {
          theme: {
            name: "theme",
            ...(
              input.workspaces as
                { readonly globs: Readonly<Record<string, object>> } | undefined
            )?.globs.theme,
          },
        },
      },
    },
    configFile: undefined,
  });
}

describe("workspace child resolvers", () => {
  test("evaluates when.installed against the workspace's own package.json", async () => {
    const config = loadProject({
      dependencies: { "theme-only": "1.0.0" },
    });

    const child = await config.context.scope("theme");

    await expect(
      config.context.registry.isActive(installed.name, child),
    ).resolves.toBe(true);

    await expect(
      config.context.registry.isActive(installed.name, config),
    ).resolves.toBe(false);
  });

  test("puts the .workspace.json remainder above the glob entry", async () => {
    const config = loadProject({
      input: {
        workspaces: {
          globs: {
            theme: {
              traits: { enable: ["published"] },
            },
          },
        },
      },
      metafile: {
        traits: { enable: [] },
      },
    });

    const child = await config.context.scope("theme");

    await expect(child.resolve("traits")).resolves.toEqual({
      published: false,
    });

    await expect(
      child.origin("traits.adjustments", ["traits", "enable"]),
    ).resolves.toEqual({
      kind: "statement",
      source: "theme/.workspace.json",
    });
  });

  test("names the layer an invalid input value comes from", async () => {
    const config = loadProject({
      input: {
        workspaces: {
          globs: {
            theme: {
              traits: { enable: ["unknown-trait"] },
            },
          },
        },
      },
    });

    await expect(config.context.scope("theme")).rejects.toThrow(
      'workspaces.globs "theme": traits.enable.0 is invalid',
    );
  });

  test("refuses a project-only key in .workspace.json", async () => {
    const config = loadProject({
      metafile: {
        git: {},
      },
    });

    await expect(config.context.scope("theme")).rejects.toThrow(
      'Config key "git" is project-only',
    );
  });

  test("refuses a project-only key in a glob entry", async () => {
    const config = loadProject({
      input: {
        workspaces: {
          globs: {
            theme: {
              vscode: {},
            },
          },
        },
      },
    });

    await expect(config.context.scope("theme")).rejects.toThrow(
      'Config key "vscode" is project-only',
    );
  });

  test("finds a repeated list item once in each file stating it, none for a workspace inheriting it", async () => {
    const config = loadProject({
      input: {
        typescript: {
          tsconfig: { unmanaged: ["paths", "paths"] },
        },
        src: {
          generated: ["a.ts", "a.ts"],
        },
      },
      metafile: {
        src: { generated: ["b.ts", "b.ts"] },
      },
    });

    const child = await config.context.scope("theme");

    for (const scoped of [config, child, config.context.copy()]) {
      await scoped.resolve("typescript.options");

      await scoped.resolve("src.options");
    }

    expect(
      toSorted(map(config.context.findings(), ({ message }) => message)),
    ).toEqual([
      `${config.context.root}: src.generated lists a.ts more than once`,
      `${config.context.root}: typescript.tsconfig.unmanaged lists paths more than once`,
      "theme/.workspace.json: src.generated lists b.ts more than once",
    ]);
  });

  test("inherits inherited keys from the root and resolves the rest from the workspace", async () => {
    const config = loadProject({
      input: {
        typescript: { verbatimModuleSyntax: false },
        traits: { enable: ["published"] },
      },
      metafile: {
        preset: "app",
      },
    });

    const child = await config.context.scope("theme");

    await expect(child.resolve("typescript.options")).resolves.toMatchObject({
      verbatimModuleSyntax: false,
    });

    await expect(
      child.origin("typescript.options", [
        "typescript",
        "verbatimModuleSyntax",
      ]),
    ).resolves.toEqual({ kind: "default", source: "root config" });

    await expect(child.resolve("traits")).resolves.toEqual({
      published: false,
    });

    await expect(config.resolve("traits")).resolves.toEqual({
      published: true,
    });
  });

  test("keeps the root's other values of an inherited key the workspace sets in part", async () => {
    const config = loadProject({
      input: {
        typescript: { verbatimModuleSyntax: false },
      },
      metafile: {
        typescript: {
          tsconfig: { unmanaged: ["x"] },
        },
      },
    });

    const child = await config.context.scope("theme");

    await expect(child.resolve("typescript.options")).resolves.toMatchObject({
      verbatimModuleSyntax: false,
    });
  });

  test("inherits a record whose keys hold dots as the root states it", async () => {
    const globals = {
      "shopify": {
        level: "observing",
        symbols: { "intents.invoke": "effectful" },
      },
      "Shopify.analytics": "observing",
    };

    const config = loadProject({
      input: {
        structure: {
          effects: { globals },
        },
      },
    });

    const child = await config.context.scope("theme");

    await expect(config.resolve("structure.options")).resolves.toMatchObject({
      effects: { globals },
    });

    await expect(child.resolve("structure.options")).resolves.toMatchObject({
      effects: { globals },
    });
  });

  test("resolves the effects fallback by who declares the unit, rejecting a single level", async () => {
    const fallback = { project: "effectful" };

    const config = loadProject({
      input: {
        structure: {
          effects: { fallback },
        },
      },
    });

    await expect(config.resolve("structure.options")).resolves.toMatchObject({
      effects: { fallback },
    });

    const single = loadProject({
      input: {
        structure: {
          effects: { fallback: "effectful" },
        },
      },
    });

    await expect(single.resolve("structure.options")).rejects.toThrow(
      "fallback",
    );
  });

  test("keeps the root's dotted keys beside the keys a workspace adds to the same record", async () => {
    const config = loadProject({
      input: {
        structure: {
          effects: {
            globals: {
              shopify: {
                level: "observing",
                symbols: { "intents.invoke": "effectful" },
              },
            },
          },
        },
      },
      metafile: {
        structure: {
          effects: {
            globals: { fetch: "effectful" },
          },
        },
      },
    });

    const child = await config.context.scope("theme");

    await expect(child.resolve("structure.options")).resolves.toMatchObject({
      effects: {
        globals: {
          fetch: "effectful",
          shopify: {
            level: "observing",
            symbols: { "intents.invoke": "effectful" },
          },
        },
      },
    });
  });

  test("resolves each scope's Node instance at its own runtime.node", async () => {
    const config = loadProject({
      input: {
        runtime: {
          node: 22,
        },
        environments: {
          src: {
            execution: { globals: "node" },
          },
        },
      },
      metafile: {
        runtime: {
          node: 24,
        },
        environments: {
          src: {
            execution: { globals: "node" },
          },
        },
      },
    });

    const child = await config.context.scope("theme");

    const [root, workspace] = await awaitAll([
      config.resolve("environments.execution"),
      child.resolve("environments.execution"),
    ]);

    expect(root.src?.runtime).toEqual({ kind: "node", major: 22 });
    expect(workspace.src?.runtime).toEqual({ kind: "node", major: 24 });
  });

  test("discovers a workspace namespace its preset places, without a .namespace.json", async () => {
    const config = loadProject({
      input: {
        extensions: [
          {
            name: "edge-fixture",
            contributes: {
              presets: [
                {
                  name: "edge",
                  traits: [],
                  load() {
                    return toPromise({
                      environments: {
                        src: { dirs: [] },
                        edge: { preset: "src", dirs: ["src"] },
                      },
                    });
                  },
                },
              ],
            },
          },
        ],
      },
      metafile: {
        preset: "edge",
      },
    });

    const context = await config.resolve("structure.context");

    const { namespaces, environments } = await context.discover();

    expect(namespaces.theme?.src?.dirs).toEqual(["theme/src"]);

    expect(
      map(
        filter(environments.instances, ({ dirs }) => {
          return includes(dirs, "theme/src");
        }),
        ({ environment, scope }) => {
          return { environment, scope };
        },
      ),
    ).toEqual([{ environment: "edge", scope: "theme" }]);
  });

  test("resolves project keys through the root", async () => {
    const config = loadProject({});

    const child = await config.context.scope("theme");

    await expect(child.resolve("scopes")).resolves.toBe(
      await config.resolve("scopes"),
    );
  });

  test("activates a when.preset extension only in the scopes selecting its preset", async () => {
    const config = loadProject({
      metafile: { preset: "library" },
    });

    const child = await config.context.scope("theme");

    const { registry } = config.context;

    await expect(
      registry.contributions("test.entries", config),
    ).resolves.toEqual([]);

    expect(
      map(await registry.contributions("test.entries", child), ({ entry }) => {
        return entry.name;
      }),
    ).toEqual(["preset-entry"]);
  });

  test("keeps a when.preset extension inactive while its when.installed package is missing", async () => {
    const config = loadProject({
      metafile: { preset: "library" },
    });

    const child = await config.context.scope("theme");

    await expect(
      config.context.registry.isActive(presetInstalled.name, child),
    ).resolves.toBe(false);
  });
});
