import { picklist } from "valibot";
import { describe, expect, test } from "vitest";

import { toPromise } from "@auaust/toolkit/async";

import {
  createProjectConfig,
  type Extension,
  type LoadedConfig,
} from "#project/config";
import { runSync } from "#project/sync";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import type { SourceDeclaration, TagDeclaration } from "#project/docs";

const relationTags: readonly TagDeclaration[] = [
  {
    name: "relates",
    body: "inline",
    scope: "export",
  },
  {
    name: "native",
    body: "inline",
    schema: picklist(["equal", "similar"]),
  },
];

const fixture = `/**
 * Adds two numbers.
 *
 * @remarks Never overflows.
 */
export function add(a: number, b: number): number {
  return a + b;
}

/**
 * Pads a value.
 *
 * @relates specialises string.padStart
 * @stable
 */
export function pad(value: string): string;
/**
 * Pads a value to a length.
 *
 * @experimental
 */
export function pad(value: string, length: number): string;
/**
 * Implementation.
 */
export function pad(value: string, length = 2): string {
  return value.padStart(length);
}

/**
 * Hidden.
 */
function hidden(): void {}

export * from "./other";
`;

function createConfig(
  files: Record<string, string>,
  extension: Partial<Extension> = {},
) {
  const project = createTemporaryProject({
    "package.json": '{ "name": "project", "type": "module" }',
    ...files,
  });

  return createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({
      extensions: [
        {
          name: "relations",
          ...extension,
          contributes: {
            "docs.tags": [
              {
                name: "relations",
                load() {
                  return toPromise(relationTags);
                },
              },
            ],
            ...extension.contributes,
          },
        },
      ],
    }),
    configFile: undefined,
  });
}

describe("declarations section", () => {
  test("reads exported declarations with their tags per signature", async () => {
    const config = createConfig({ "src/fixture.ts": fixture });

    const declarations = await config.resolve("declarations");

    expect(await declarations.of("src/fixture.ts")).toEqual([
      {
        name: "add",
        kind: "function",
        tags: [],
        signatures: [
          {
            description: "Adds two numbers.",
            tags: [{ name: "remarks", value: "Never overflows." }],
          },
        ],
      },
      {
        name: "pad",
        kind: "function",
        tags: [
          {
            name: "relates",
            value: "specialises string.padStart",
          },
        ],
        signatures: [
          {
            description: "Pads a value.",
            tags: [{ name: "stable", value: true }],
          },
          {
            description: "Pads a value to a length.",
            tags: [{ name: "experimental", value: true }],
          },
        ],
      },
    ] satisfies SourceDeclaration[]);
  });

  test("resolves local export specifiers, default expressions and destructured constants", async () => {
    const config = createConfig({
      "src/local.ts": `/**
 * Doubles a number.
 */
function double(value: number): number {
  return value * 2;
}

/**
 * Bounds.
 */
export const { min, max: [ceiling] } = { min: 0, max: [1] };

/**
 * The default settings.
 */
export default { verbose: false };

export { double, double as twice };
export { imported } from "./other";
`,
      "src/default.ts": `/**
 * Halves a number.
 */
const half = (value: number): number => value / 2;

export default half;
`,
    });

    const declarations = await config.resolve("declarations");

    const doubled = {
      kind: "function",
      tags: [],
      signatures: [{ description: "Doubles a number.", tags: [] }],
    } as const;

    const bounds = {
      kind: "const",
      tags: [],
      signatures: [{ description: "Bounds.", tags: [] }],
    } as const;

    expect(await declarations.of("src/local.ts")).toEqual([
      {
        name: "min",
        ...bounds,
      },
      {
        name: "ceiling",
        ...bounds,
      },
      {
        name: "default",
        kind: "const",
        tags: [],
        signatures: [{ description: "The default settings.", tags: [] }],
      },
      {
        name: "double",
        ...doubled,
      },
      {
        name: "twice",
        ...doubled,
      },
    ] satisfies SourceDeclaration[]);

    expect(await declarations.of("src/default.ts")).toEqual([
      {
        name: "default",
        kind: "const",
        tags: [],
        signatures: [{ description: "Halves a number.", tags: [] }],
      },
    ] satisfies SourceDeclaration[]);
  });

  test("rejects an invalid tag value naming the file and the tag", async () => {
    const config = createConfig({
      "src/invalid.ts": "/**\n * @native unknown\n */\nexport const a = 1;\n",
    });

    const declarations = await config.resolve("declarations");

    await expect(declarations.of("src/invalid.ts")).rejects.toThrow(
      /`src\/invalid\.ts`: `@native`/,
    );
  });

  test("sees the declarations a generate target staged in the same sync", async () => {
    const read: (readonly SourceDeclaration[])[] = [];

    const config = createConfig(
      {
        "tsconfig.json": "{}",
      },
      {
        contributes: {
          "sync.targets": [
            {
              name: "generator",
              stage: "generate",
              load() {
                return toPromise(async (loaded: LoadedConfig) => {
                  await loaded.resolve("declarations");

                  await loaded.context.filesystem.write(
                    "src/generated.ts",
                    "/**\n * Generated.\n */\nexport const generated = 1;\n",
                  );
                });
              },
            },
            {
              name: "reader",
              stage: "write",
              load() {
                return toPromise(async (loaded: LoadedConfig) => {
                  const declarations = await loaded.resolve("declarations");

                  read.push(await declarations.of("src/generated.ts"));
                });
              },
            },
          ],
        },
      },
    );

    await runSync(config, { names: ["generator", "reader"] });

    expect(read).toEqual([
      [
        {
          name: "generated",
          kind: "const",
          tags: [],
          signatures: [{ description: "Generated.", tags: [] }],
        },
      ],
    ]);
  });
});
