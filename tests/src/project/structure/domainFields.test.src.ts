import { picklist } from "valibot";
import { describe, expect, test } from "vitest";

import { declare } from "@auaust/nexus/options";
import { filter, find, join, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";
import { entries, fromEntries, keys } from "@auaust/toolkit/object";
import { raw } from "@auaust/toolkit/string";

import { collectStructureNodes } from "#batiment/structure";
import { createProjectConfig, type Extension } from "#project/config";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import type { FieldEntry } from "#batiment/languages/ports";

function createField(
  member: FieldEntry["member"],
  name = "audience",
): FieldEntry {
  return {
    name,
    member,
    load() {
      return toPromise(
        declare(picklist(["staff", "partners", "public"]), {
          optional: { value: "public" },
        }),
      );
    },
  };
}

function createExtension(
  name: string,
  fields: readonly FieldEntry[],
): Extension {
  return {
    name,
    batiment: {
      name,
      contributes: { fields },
    },
  };
}

function createConfig({
  fields = [createField("domain")],
  extensions = [createExtension("audiences", fields)],
  src: source = {},
  environments = {},
  files = {},
}: {
  fields?: readonly FieldEntry[];
  extensions?: readonly Extension[];
  src?: object;
  environments?: object;
  files?: Readonly<Record<string, string>>;
}) {
  return createProjectConfig({
    root: createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
      "src/feature/index.ts": "",
      "src/feature/nested/index.ts": "",
      ...files,
    }).root,
    raw: {
      extensions,
      src: source,
      environments,
    },
    configFile: undefined,
    reporter: createTestReporter(),
  });
}

async function readDomains(options: Parameters<typeof createConfig>[0]) {
  const { src } = await createConfig(options).resolve("structure");

  if (src === undefined) {
    throw new Error("The project has no src structure");
  }

  return {
    errors: filter(src.diagnostics, ({ severity }) => severity === "error"),
    audiences: fromEntries(
      map(
        filter(collectStructureNodes(src.root), ({ kind }) => {
          return kind === "domain";
        }),
        ({ path, contributed = {} }) => {
          return [path, Reflect.get(contributed, "audience") as unknown];
        },
      ),
    ),
  };
}

describe("fields extensions add to domains and namespaces", () => {
  test("a field of the config applies to its domain, a sub-domain keeping the default", async () => {
    const { audiences, errors } = await readDomains({
      src: {
        structure: {
          domains: {
            feature: { audience: "staff" },
          },
        },
      },
    });

    expect(errors).toEqual([]);

    expect(audiences).toEqual({
      "src/feature": "staff",
      "src/feature/nested": "public",
    });
  });

  test("a field named like an inherited object member keeps its default where unset", async () => {
    const { src } = await createConfig({
      fields: [createField("domain", "constructor")],
    }).resolve("structure");

    const [feature] = src?.root.children ?? [];

    expect(entries(feature?.contributed ?? {})).toContainEqual([
      "constructor",
      "public",
    ]);
  });

  test("a metafile wins over the domain's name, which wins over a glob", async () => {
    const source = {
      structure: {
        domains: {
          "f*": { audience: "partners" },
          "feature": { audience: "staff" },
        },
      },
    };

    const named = await readDomains({ src: source });

    const described = await readDomains({
      src: source,
      files: { "src/feature/.domain.json": '{ "audience": "public" }' },
    });

    expect(named.audiences["src/feature"]).toBe("staff");
    expect(named.errors).toEqual([]);
    expect(described.audiences["src/feature"]).toBe("public");

    expect(described.errors).toEqual([
      expect.objectContaining({
        code: "config-metafile-conflict",
        message: expect.stringContaining("sets audience in both") as unknown,
      }),
    ]);
  });

  test.each([
    ['{ "audience": "nobody" }', "audience"],
    ['{ "audiense": "staff" }', "audiense"],
  ])("the metafile %s is reported as invalid", async (metafile, key) => {
    const { errors } = await readDomains({
      files: { "src/feature/.domain.json": metafile },
    });

    expect(errors).toEqual([
      expect.objectContaining({
        code: "invalid-metafile",
        message: expect.stringContaining(key) as unknown,
      }),
    ]);
  });

  test.each([{ audience: "nobody" }, { audiense: "staff" }])(
    "a nested domain of the config setting %o fails, naming it",
    async (domain) => {
      const config = createConfig({
        src: {
          structure: {
            domains: {
              feature: {
                domains: { nested: domain },
              },
            },
          },
        },
      });

      await expect(config.resolve("src.options")).rejects.toThrow(
        new RegExp(
          raw`feature\.domains\.nested[\s\S]*${join(keys(domain), "")}`,
        ),
      );
    },
  );

  test("a field batiment declares is refused, naming the field and extension", async () => {
    const config = createConfig({ fields: [createField("domain", "purpose")] });

    await expect(config.resolve("structure.contract")).rejects.toThrow(
      'audiences contributes the domain field "purpose", which batiment declares',
    );
  });

  test("two extensions contributing one domain field are refused", () => {
    expect(() => {
      createConfig({
        extensions: [
          createExtension("first", [createField("domain")]),
          createExtension("second", [createField("domain")]),
        ],
      });
    }).toThrow(/(?=[\s\S]*audience)(?=[\s\S]*second)/);
  });

  test("one name contributed to roles and to domains applies to both", async () => {
    const options = {
      fields: [createField("role"), createField("domain")],
      src: {
        roles: [
          {
            name: "pages",
            audience: "partners",
          },
        ],
        structure: {
          domains: {
            feature: { audience: "staff" },
          },
        },
      },
    };

    const { audiences } = await readDomains(options);

    const { src } = await createConfig(options).resolve("environmentRoles");

    expect(audiences["src/feature"]).toBe("staff");
    expect(src?.roles).toHaveProperty("pages.audience", "partners");
  });

  test("a namespace takes the fields contributed to namespaces, its metafile winning, an inferred one keeping the default, a domain it holds taking none", async () => {
    const { src } = await createConfig({
      fields: [createField("namespace")],
      src: {
        structure: {
          audience: "staff",
          namespaces: {
            group: { audience: "staff" },
          },
        },
      },
      files: {
        "src/group/.namespace.json": '{ "audience": "partners" }',
        "src/group/member/index.ts": "",
        "src/inferred/member/index.ts": "",
      },
    }).resolve("structure");

    const audiences = map(
      src === undefined ? [] : collectStructureNodes(src.root),
      (node) => {
        return [
          node.path,
          Reflect.get(node.contributed ?? {}, "audience") as unknown,
        ];
      },
    );

    expect(fromEntries(audiences)).toMatchObject({
      ".": "staff",
      "src/group": "partners",
      "src/group/member": undefined,
      "src/inferred": "public",
    });
  });

  test.each([
    [undefined, {}, "public", []],
    ["partners", {}, "partners", []],
    [
      undefined,
      {
        "fonts/.namespace.json": '{ "audience": "staff" }',
      },
      "staff",
      [],
    ],
    [
      "partners",
      {
        "fonts/.namespace.json": '{ "audience": "staff" }',
      },
      "staff",
      ["config-metafile-conflict"],
    ],
    [
      undefined,
      {
        "fonts/.namespace.json": '{ "audience": "staff" }',
        "glyphs/.namespace.json": '{ "audience": "partners" }',
      },
      "staff",
      ["metafile-field-conflict"],
    ],
    [
      undefined,
      {
        "fonts/.namespace.json": '{ "audience": "nobody" }',
      },
      "public",
      ["invalid-metafile"],
    ],
  ])(
    "a namespace without a structure, set %o in the config and %o in metafiles, takes %o",
    async (audience, files, expected, codes) => {
      const { tree } = await createConfig({
        fields: [createField("namespace")],
        environments: {
          fonts: {
            preset: "foreign",
            dirs: ["fonts", "glyphs"],
            audience,
          },
        },
        files: {
          "fonts/build.py": "",
          "glyphs/build.py": "",
          ...files,
        },
      })
        .resolve("structure.context")
        .then((context) => context.discover());

      const namespace = find(tree.scopes["."]?.namespaces, ({ name }) => {
        return name === "fonts";
      });

      expect(Reflect.get(namespace?.contributed ?? {}, "audience")).toBe(
        expected,
      );

      expect(
        map(
          filter(tree.diagnostics, ({ severity }) => {
            return severity === "error";
          }),
          ({ code }) => {
            return code;
          },
        ),
      ).toEqual(codes);
    },
  );

  test.each([
    [
      "fonts",
      {
        preset: "foreign",
        dirs: ["fonts"],
        audiense: "staff",
      },
      "audiense",
    ],
    [
      "src",
      {
        audience: "staff",
      },
      "sets audience for a top-level namespace",
    ],
  ])(
    "the registration of %s setting %o fails, naming the field",
    async (name, registration, message) => {
      const context = await createConfig({
        fields: [createField("namespace")],
        environments: { [name]: registration },
      }).resolve("structure.context");

      await expect(context.discover()).rejects.toThrow(message);
    },
  );

  test.each(["src/.namespace.json", "src/group/.namespace.json"])(
    "the metafile %s setting a field no extension contributes is reported",
    async (file) => {
      const { errors } = await readDomains({
        fields: [createField("namespace")],
        files: { [file]: '{ "audiense": "staff" }' },
      });

      expect(errors).toContainEqual(
        expect.objectContaining({
          code: "invalid-metafile",
          message: expect.stringContaining("audiense") as unknown,
        }),
      );
    },
  );
});
