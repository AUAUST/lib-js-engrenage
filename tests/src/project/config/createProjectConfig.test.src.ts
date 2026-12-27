import { boolean } from "valibot";
import { describe, expect, test } from "vitest";

import { declare } from "@auaust/nexus/options";
import { filter, map, toSorted } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";
import type {
  EntryShape,
  ExtensionShape,
  Registry,
} from "@auaust/nexus/extensions";

import { declareSection, type Resolver } from "#foundation/options";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { validateConfig } from "#project/config/operations/validateConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type {
  ConfigContext,
  ConfigResolver,
  Extension,
} from "#project/config/types";

import * as builtins from "#workflows/builtins/entry.ts";

const fixture = { name: "external-fixture" };

const gatedSchema = declare(boolean(), {
  optional: { value: false },
});

const gatedSection = declareSection({
  declaration: gatedSchema,
  resolve(_input, _config, reading): boolean {
    return reading.resolve(undefined);
  },
});

const gated = {
  name: "gated-fixture",
  when: {
    installed: "absent-package",
  },
  owns: {
    keys: {
      gated: {
        input: "gated",
        load() {
          return toPromise(gatedSection);
        },
      },
    },
  },
  contributes: {
    "test.entries": [{ name: "gated-entry" }],
  },
};

const slotOwner = {
  name: "slot-fixture",
  owns: {
    slots: {
      "test.entries": {},
    },
  },
};

function createGatedConfig(packageJson: Readonly<Record<string, unknown>>) {
  return createProjectConfig({
    root: createTemporaryProject({
      "package.json": JSON.stringify({
        name: "gated",
        ...packageJson,
      }),
    }).root,
    raw: { extensions: [gated, slotOwner], gated: true },
    configFile: undefined,
  });
}

function createConfig(raw: Readonly<Record<string, unknown>>) {
  return createProjectConfig({
    root: createTemporaryProject().root,
    raw,
    configFile: undefined,
  });
}

describe("createProjectConfig", () => {
  test("re-resolves a memoized key reading packageJson after its file is staged", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "before", "type": "module" }',
    });

    const nameSection = declareSection({
      async resolve(
        _input,
        config: ConfigResolver,
      ): Promise<string | undefined> {
        return (await config.resolve("packageJson")).optional.name;
      },
    });

    const extension = {
      name: "name-fixture",
      owns: {
        keys: {
          packageName: {
            load() {
              return nameSection;
            },
          },
        },
      },
    } satisfies Extension;

    const config: Resolver<ConfigContext> = createProjectConfig({
      root: project.root,
      raw: { extensions: [extension] },
      configFile: undefined,
    });

    expect(await config.resolve("packageName")).toBe("before");

    await config.context.filesystem.write(
      config.context.path("package.json"),
      '{ "name": "after", "type": "module" }',
    );

    expect(await config.resolve("packageName")).toBe("after");
  });

  test("registers the built-ins in the order of their export names", () => {
    const names = map(
      createConfig({}).context.registry.extensions,
      ({ name }) => name,
    );

    const ordered = map(toSorted(keys(builtins)), (exported) => {
      return builtins[exported].name;
    });

    expect(names).toEqual(ordered);
  });

  test("collects nested extension lists flattened in listed order", () => {
    const [a, b, c] = map(["a", "b", "c"], (name) => {
      return { name };
    });

    const listed = createConfig({
      extensions: [[a, b], c],
    }).context.registry.extensions.slice(-3);

    expect(listed).toEqual([a, b, c]);
  });

  test("steers built-ins and listed extensions from the top-level map and from maps in lists", () => {
    const builtin = createConfig({
      extensions: {
        "tools/vscode": { "sync.targets": false },
      },
    }).context.registry;

    expect(
      filter(builtin.registered("sync.targets"), ({ extension }) => {
        return extension.name === "tools/vscode";
      }),
    ).toEqual([]);

    expect(builtin.get("keys", "vscode")).toBeDefined();

    const listed = createConfig({
      extensions: [
        [
          {
            "external-fixture": {
              "docs.tags": { left: false },
            },
          },
        ],
        {
          name: "external-fixture",
          contributes: {
            "docs.tags": [
              { name: "left", load: () => toPromise(() => []) },
              { name: "kept", load: () => toPromise(() => []) },
            ],
          },
        },
      ],
    }).context.registry;

    expect(
      map(
        filter(listed.registered("docs.tags"), ({ extension }) => {
          return extension.name === "external-fixture";
        }),
        ({ entry }) => {
          return entry.name;
        },
      ),
    ).toEqual(["kept"]);
  });

  test("keeps an extension activating on a preset the project leaves out", () => {
    expect(() => {
      return createConfig({
        extensions: {
          "tools/shopify/theme": { presets: false },
        },
      });
    }).not.toThrow();
  });

  test("rejects two maps stating one library, naming both", () => {
    expect(() => {
      return createConfig({
        extensions: [
          {
            "tools/eslint": false,
          },
          [
            {
              "tools/eslint": { "gate.steps": true },
            },
          ],
        ],
      });
    }).toThrow(
      'extensions[0]["tools/eslint"] and extensions[1][0]["tools/eslint"] both state what to take of "tools/eslint"',
    );
  });

  test("rejects a choice that is neither a flag nor a map, naming its path", () => {
    expect(() => {
      return createConfig({
        extensions: {
          "tools/eslint": { "gate.steps": "none" },
        },
      });
    }).toThrow(/Invalid extensions config[\s\S]*tools\/eslint\.gate\.steps/u);
  });

  test("rejects an extension listed twice", () => {
    expect(() => createConfig({ extensions: [fixture, fixture] })).toThrow(
      'Extension "external-fixture" is registered twice',
    );
  });

  test("rejects an extension activating on a preset no extension contributes", () => {
    expect(() => {
      return createConfig({
        extensions: [
          {
            name: "typo-fixture",
            when: { preset: "libary" },
          },
        ],
      });
    }).toThrow(/typo-fixture activates on preset "libary"/u);
  });

  test("rejects a listed value that is not an extension, naming its index", () => {
    expect(() => createConfig({ extensions: [1] })).toThrow(
      /Invalid extensions config[\s\S]*at 0/u,
    );
  });

  test("rejects a listed extension whose slot entries are not a list, naming the slot", () => {
    expect(() => {
      return createConfig({
        extensions: [
          {
            name: "x",
            contributes: {
              "sync.targets": {},
            },
          },
        ],
      });
    }).toThrow(/x contributes to `sync\.targets`[\s\S]*is no list/u);
  });

  test("takes versioned contributions, an extension activating on a preset stated so", () => {
    const { context } = createConfig({
      extensions: [
        {
          name: "versioned",
          contributes: {
            presets: {
              version: "1.0",
              entries: [
                {
                  name: "versioned-preset",
                  traits: [],
                },
              ],
            },
          },
        },
        {
          name: "activated",
          when: { preset: "versioned-preset" },
        },
      ],
    });

    expect(
      map(context.registry.registered("presets"), ({ entry }) => entry.name),
    ).toContain("versioned-preset");
  });

  test("rejects a listed extension owning a key without load, naming the path", () => {
    expect(() => {
      return createConfig({
        extensions: [
          {
            name: "x",
            owns: {
              keys: {
                x: {},
              },
            },
          },
        ],
      });
    }).toThrow(/Invalid extensions config[\s\S]*at 0\.owns\.keys\.x\.load/u);
  });

  test("keeps every field of a listed extension's contributed entries", () => {
    const entry = {
      name: "entry",
      flags: { mode: "strict" },
      load() {
        return toPromise(undefined);
      },
    };

    const extension = {
      name: "x",
      contributes: { "test.entries": [entry] },
    };

    expect(
      createConfig({ extensions: [slotOwner, extension] }).context.registry
        .extensions,
    ).toContainEqual(extension);
  });

  test("refuses the keys of an inactive owner on read, still validating their input", async () => {
    const config = createGatedConfig({});

    const registry: Registry<
      ExtensionShape<Readonly<Record<string, EntryShape>>>
    > = config.context.registry;

    const open: Resolver<ConfigContext> = config;

    expect(await registry.contributions("test.entries", config)).toEqual([]);

    await expect(open.resolve("gated")).rejects.toThrow(
      'Config key "gated" belongs to gated-fixture, which is inactive: install absent-package',
    );

    await expect(validateConfig(config)).resolves.toBe(config);
  });

  test("refuses the keys of an owner with unmet requirements", async () => {
    const open: Resolver<ConfigContext> = createConfig({
      extensions: [
        {
          name: "needs-eslint",
          requires: ["tools/eslint"],
          owns: {
            keys: {
              needsEslint: {
                input: "needsEslint",
                load() {
                  return toPromise(gatedSection);
                },
              },
            },
          },
        },
      ],
    });

    await expect(open.resolve("needsEslint")).rejects.toThrow(
      'Config key "needsEslint" belongs to needs-eslint, whose requirements are unmet: needs-eslint requires tools/eslint, which is inactive: install eslint',
    );
  });

  test("resolves the keys of an owner whose package is installed", async () => {
    const open: Resolver<ConfigContext> = createGatedConfig({
      devDependencies: { "absent-package": "1.0.0" },
    });

    expect(await open.resolve("gated")).toBe(true);
  });
});
