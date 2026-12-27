import { picklist, string } from "valibot";
import { describe, expect, test } from "vitest";

import { declare, declareList } from "@auaust/nexus/options";

import { noEffects } from "#batiment/effects/constants";
import { resolveRoles } from "#batiment/roles";
import { createProjectConfig, type Extension } from "#project/config";
import { createRolePreset } from "#project/roles";
import { describeProjectDirectories } from "#project/structure/operations/describeProjectDirectories.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import type { FieldEntry, FieldOwner } from "#batiment/languages/ports";

const audience = {
  name: "audience",
  member: "role",
  load() {
    return Promise.resolve(
      declare(picklist(["staff", "public"]), {
        optional: { value: "public" },
      }),
    );
  },
} satisfies FieldEntry;

const owners = {
  name: "owners",
  member: "role",
  load() {
    return Promise.resolve(
      declareList(string(), {
        optional: { value: [] },
      }),
    );
  },
} satisfies FieldEntry;

function createExtension(
  name: string,
  fields: readonly FieldEntry[],
  presetOptions: object = {},
): Extension {
  return {
    name,
    batiment: {
      name,
      contributes: { fields },
    },
    contributes: {
      roles: [
        {
          name: `${name}-pages`,
          load() {
            return Promise.resolve(
              createRolePreset({ name: `${name}-pages`, ...presetOptions }),
            );
          },
          environments: ["src"],
        },
      ],
    },
  };
}

function createConfig(
  extensions: readonly Extension[],
  roles: readonly object[] = [],
  structure: object = {},
) {
  const reporter = createTestReporter();

  const config = createProjectConfig({
    root: createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/index.ts": "",
    }).root,
    raw: {
      extensions,
      ...withSourceRuntime({
        src: { ...structure, roles },
      }),
    },
    configFile: undefined,
    reporter,
  });

  return { config, reporter };
}

describe("contributed role fields", () => {
  test("resolve on default and listed roles, a set value replacing the preset's", async () => {
    const { config } = createConfig(
      [createExtension("fixture", [audience], { audience: "staff" })],
      [{ name: "forms" }, { name: "screens", audience: "staff" }],
    );

    const { src } = await config.resolve("environmentRoles");

    expect(src?.roles).toMatchObject({
      "fixture-pages": { audience: "staff" },
      "forms": { audience: "public" },
      "screens": { audience: "staff" },
    });
  });

  test("resolve on nested roles and on a preset's, an option replacing the preset's value", async () => {
    const { config } = createConfig([createExtension("fixture", [audience])]);

    const defaults = { name: "views", audience: "staff" };
    const options = { audience: "public", roles: [defaults] };

    const { roles } = resolveRoles({
      namespace: "src",
      roles: [createRolePreset(defaults)(options)],
      contract: await config.resolve("roles.contract"),
      scopes: ["views/views"],
      effects: noEffects,
      typeImports: true,
      published: true,
    });

    expect(roles).toMatchObject({
      "views": { audience: "public" },
      "views/views": { audience: "staff" },
    });
  });

  test("refuse a value their schema rejects, naming its path", async () => {
    const { config } = createConfig(
      [createExtension("fixture", [audience])],
      [{ name: "forms", roles: [{ name: "inputs", audience: "robots" }] }],
    );

    await expect(config.resolve("environmentRoles")).rejects.toThrow(
      /src\.roles\.0\.roles\.0\.audience.*robots/v,
    );
  });

  test("refuse a field no extension declares on a contributed preset, naming the role's path", async () => {
    const {
      config,
    } = createConfig([createExtension("fixture", [], { audience: "staff" })]);

    await expect(config.resolve("environmentRoles")).rejects.toThrow(
      /src\.roles\.fixture-pages[\s\S]*audience/v,
    );
  });

  test("find a duplicated list item, naming its source and role", async () => {
    const { config } = createConfig(
      [createExtension("fixture", [owners], { owners: ["bob", "bob"] })],
      [
        {
          name: "forms",
          owners: ["ada", "ada"],
          roles: [{ name: "inputs", owners: ["eve", "eve"] }],
        },
      ],
    );

    await config.resolve("environmentRoles");

    expect(config.context.findings().map(({ message }) => message)).toEqual([
      "the default roles of src: src.roles.fixture-pages.owners lists bob more than once",
      `${config.context.root}: src.roles.forms.owners lists ada more than once`,
      `${config.context.root}: src.roles.forms.roles.inputs.owners lists eve more than once`,
    ]);
  });

  test("find a duplicated list item on a role a nested namespace enables, naming its whole path", async () => {
    const {
      config,
    } = createConfig([createExtension("fixture", [owners])], [], {
      structure: {
        namespaces: {
          admin: {
            namespaces: {
              billing: {
                roles: {
                  enable: [{ name: "forms", owners: ["ada", "ada"] }],
                },
              },
            },
          },
        },
      },
    });

    const context = await config.resolve("structure.context");

    await context.walkAll();

    expect(config.context.findings().map(({ message }) => message)).toEqual([
      `${config.context.root}: src.structure.namespaces.admin.namespaces.billing.roles.enable.forms.owners lists ada more than once`,
    ]);
  });

  test("complete their value from the role's batiment options, or refuse it naming the role", async () => {
    const completed = {
      ...audience,
      complete() {
        return Promise.resolve(
          (value: string, { name, options }: FieldOwner) => {
            if (options.public && value === "staff") {
              throw new Error(
                `The public role ${name} takes no staff audience`,
              );
            }

            return options.public ? "everyone" : value;
          },
        );
      },
    } satisfies FieldEntry;

    const extensions = [createExtension("fixture", [completed])];

    const { config } = createConfig(extensions, [
      { name: "forms", public: true },
      { name: "screens", audience: "staff" },
    ]);

    const { src } = await config.resolve("environmentRoles");

    expect(src?.roles).toMatchObject({
      forms: { audience: "everyone" },
      screens: { audience: "staff" },
    });

    const refused = createConfig(extensions, [
      {
        name: "forms",
        roles: [
          {
            name: "inputs",
            public: true,
            audience: "staff",
          },
        ],
      },
    ]);

    await expect(refused.config.resolve("environmentRoles")).rejects.toThrow(
      "The public role forms/inputs takes no staff audience",
    );
  });

  test("print in project maps after `index`, only where they state how", async () => {
    const printed = {
      ...audience,
      print() {
        return Promise.resolve((value: string) => `audience \`${value}\``);
      },
    } satisfies FieldEntry;

    const { config } = createConfig(
      [createExtension("fixture", [printed, owners])],
      [
        {
          name: "forms",
          purpose: "Forms.",
          index: true,
          exports: "named",
          owners: ["ada"],
        },
      ],
    );

    const [
      overview,
    ] = await describeProjectDirectories(config, ".claude/rules");

    expect(overview?.text).toContain(
      "| `forms` | Forms. |  |  | `index`, values `named`, types `named`, audience `public` |",
    );
  });

  test("refuse a domain field completing its value", () => {
    expect(() => {
      return createConfig([
        createExtension("fixture", [
          {
            ...audience,
            member: "domain",
            complete() {
              return Promise.resolve((value: string) => value);
            },
          },
        ]),
      ]);
    }).toThrow("Only a role field takes `complete`");
  });

  test("refuse a name batiment declares, naming the field and the extension", async () => {
    const { config } = createConfig([
      createExtension("fixture", [{ ...audience, name: "purpose" }]),
    ]);

    await expect(config.resolve("environmentRoles")).rejects.toThrow(
      'fixture contributes the role field "purpose", which batiment declares',
    );
  });

  test("refuse a name two extensions contribute, naming the field and both", () => {
    expect(() => {
      return createConfig([
        createExtension("first", [audience]),
        createExtension("second", [audience]),
      ]);
    }).toThrow(/(?=[\s\S]*first)(?=[\s\S]*second)[\s\S]*audience/v);
  });
});
