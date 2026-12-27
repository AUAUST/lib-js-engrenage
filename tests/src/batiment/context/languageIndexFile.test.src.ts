import { describe, expect, test } from "vitest";

import { filter, map } from "@auaust/toolkit/array";

import { collectStructureNodes } from "#batiment/structure";
import { createProjectConfig, type Extension } from "#project/config";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";

const packages: Extension = {
  name: "packages",
  batiment: {
    name: "packages",
    contributes: {
      languages: [
        {
          name: "packages",
          extensions: [".py"],
          indexFile: "__init__.py",
        },
      ],
    },
  },
};

async function listDomainPaths(
  options: Readonly<Record<string, unknown>>,
): Promise<string[]> {
  const { root } = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    "src/alpha/__init__.py": "",
    "src/beta/index.ts": "",
    "src/gamma/main.py": "",
    "more/delta/__init__.py": "",
    "more/epsilon/index.ts": "",
  });

  const config = createProjectConfig({
    root,
    raw: { extensions: [packages], ...withSourceRuntime(options) },
    configFile: undefined,
    reporter: createTestReporter(),
  });

  const { src } = await config.resolve("structure");

  return src === undefined
    ? []
    : map(
        filter(collectStructureNodes(src.root), ({ kind }) => {
          return kind === "domain";
        }),
        ({ path }) => {
          return path;
        },
      );
}

describe("the index file of an environment", () => {
  test("is the one its first language stating one names, where its roles name none", async () => {
    expect(
      await listDomainPaths({
        src: { languages: ["css", "packages"] },
      }),
    ).toEqual(["src/alpha"]);
  });

  test("is the one its index role names, over its language's", async () => {
    expect(
      await listDomainPaths({
        src: {
          languages: ["packages"],
          roles: [{ name: "index", file: ["main.py"] }],
        },
      }),
    ).toEqual(["src/gamma"]);
  });

  test("is its own in each directory of a namespace spanning several environments", async () => {
    expect(
      await listDomainPaths({
        environments: {
          src: {
            dirs: ["src"],
          },
          more: {
            preset: "src",
            dirs: ["more"],
            languages: ["packages"],
          },
        },
        src: {
          dirs: ["src", "more"],
        },
      }),
    ).toEqual(["src/beta", "more/delta"]);
  });
});
