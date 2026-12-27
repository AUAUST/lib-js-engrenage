import { describe, expect, test } from "vitest";

import { find, indexOf, last, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { createProjectConfig, type Extension } from "#project/config";
import { stable, type TagDeclaration } from "#project/docs";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

const relates: TagDeclaration = { name: "relates", body: "inline" };

function createExtension(name: string): Extension {
  return {
    name,
    contributes: {
      "docs.tags": [
        {
          name,
          load() {
            return toPromise([relates]);
          },
        },
      ],
    },
  };
}

async function resolveTags(
  input: Readonly<Record<string, unknown>>,
  extensions: readonly Extension[] = [createExtension("relations")],
) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({ extensions, ...input }),
    configFile: undefined,
  });

  const { tags } = await config.resolve("docs");

  return map(tags, ({ name }) => name);
}

describe("docs section", () => {
  test("ends the contributed list with an extension's tags", async () => {
    const names = await resolveTags({});

    expect(last(names)).toBe("relates");
    expect(indexOf(names, "description")).toBe(0);
  });

  test("replaces an appended tag in place", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        docs: {
          tags: { append: [stable({ output: "internal" })] },
        },
      }),
      configFile: undefined,
    });

    const { tags } = await config.resolve("docs");

    const names = map(tags, ({ name }) => name);

    expect(indexOf(names, "stable")).toBe(indexOf(names, "experimental") - 1);

    expect(
      find(tags, ({ name }) => {
        return name === "stable";
      })?.output,
    ).toBe("internal");
  });

  test("drops an excluded tag", async () => {
    expect(
      await resolveTags({
        docs: {
          tags: { exclude: ["remarks"] },
        },
      }),
    ).not.toContain("remarks");
  });

  test("fails when two extensions declare one tag", async () => {
    await expect(
      resolveTags({}, [createExtension("first"), createExtension("second")]),
    ).rejects.toThrow(/first.*second/);
  });

  test.each([
    [
      {
        tags: [relates, relates],
      },
      /docs\.tags declares.*@relates/,
    ],
    [
      {
        tags: { append: [relates, relates] },
      },
      /docs\.tags\.append.*@relates/,
    ],
    [
      {
        tags: { append: [relates], exclude: ["relates"] },
      },
      /appends and excludes relates/,
    ],
  ])(
    "fails on a tag declared twice or both appended and excluded",
    async (docs, error) => {
      await expect(resolveTags({ docs })).rejects.toThrow(error);
    },
  );

  test("replaces each budget value given and keeps the others", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "project", "type": "module" }',
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        docs: {
          budgets: {
            helper: {
              declaration: 40,
            },
            prose: {
              declaration: 200,
              member: 80,
              require: "off",
              reach: "package",
            },
          },
        },
      }),
      configFile: undefined,
    });

    const { budgets, overrun } = await config.resolve("docs");

    expect(budgets).toEqual({
      spec: {
        declaration: 100,
        member: 50,
        require: "warn",
        reach: "module",
      },
      standard: {
        declaration: 50,
        member: 25,
        require: "info",
        reach: "surface",
      },
      helper: {
        declaration: 40,
        member: 20,
        require: "info",
        reach: "surface",
      },
      prose: {
        declaration: 200,
        member: 80,
        require: "off",
        reach: "package",
      },
    });

    expect(overrun).toBe(2);
  });

  test("fails on a tier without a default missing a value", async () => {
    await expect(
      resolveTags({
        docs: {
          budgets: {
            prose: { declaration: 200 },
          },
        },
      }),
    ).rejects.toThrow(/docs\.budgets\.prose has no default tier/);
  });
});
