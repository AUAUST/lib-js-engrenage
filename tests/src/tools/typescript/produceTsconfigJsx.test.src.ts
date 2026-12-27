import { join } from "node:path";

import {
  createProgram,
  flattenDiagnosticMessageText,
  getParsedCommandLineOfConfigFile,
  getPreEmitDiagnostics,
  sys,
} from "typescript";
import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

const jsxNotSet = 6142;

function preact() {
  return [
    {
      name: "typescript",
      options: { tsx: "preact" },
    },
  ];
}

async function syncProject(
  environments: Record<string, unknown>,
  files: Record<string, string> = {},
  structure: Record<string, unknown> = {},
) {
  const project = createTemporaryProject({
    "package.json": "{}",
    "tsconfig.json": "{}",
    "src/index.ts": "",
    "admin/ui/Panel.tsx": "export const Panel = () => <div />;\n",
    "tests/admin.test.ts": 'import { Panel } from "../admin/ui/Panel";\n\nPanel();\n',
    ...files,
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({
      environments: {
        src: {
          dirs: ["src"],
        },
        admin: {
          preset: "src",
          dirs: ["admin"],
          languages: preact(),
          execution: { syntax: "2026-10" },
        },
        ...environments,
      },
      src: {
        dirs: ["src", "admin"],
        structure,
      },
    }),
    configFile: undefined,
  });

  await syncTsconfigFiles(config);

  await config.context.filesystem.flush();

  return {
    read(file: string) {
      return JSON.parse(project.read(file));
    },
    listDiagnosticCodes(tsconfig: string) {
      const parsed = getParsedCommandLineOfConfigFile(
        join(project.root, tsconfig),
        undefined,
        {
          ...sys,
          onUnRecoverableConfigFileDiagnostic({ messageText }) {
            throw new Error(flattenDiagnosticMessageText(messageText, "\n"));
          },
        },
      );

      if (parsed === undefined) {
        throw new Error(`${tsconfig} parses to no command line`);
      }

      const program = createProgram(parsed.fileNames, {
        ...parsed.options,
        noEmit: true,
      });

      return map(getPreEmitDiagnostics(program), ({ code }) => code);
    },
  };
}

describe("produceTsconfigJsx", () => {
  test("gives an environment the JSX settings of another environment whose modules it may import", async () => {
    const { read, listDiagnosticCodes } = await syncProject({});

    expect(read("tests/tsconfig.json").compilerOptions).toMatchObject({
      jsx: "react-jsx",
      jsxImportSource: "preact",
    });

    expect(listDiagnosticCodes("tests/tsconfig.json")).not.toContain(jsxNotSet);
  });

  test("gives an environment no JSX settings from a directory above its own in the namespace's root layers", async () => {
    const { read } = await syncProject(
      {},
      {},
      {
        layers: ["src", "*"],
        domains: {
          ui: { public: true },
        },
      },
    );

    expect(read("src/tsconfig.json").compilerOptions).not.toHaveProperty("jsx");

    expect(read("src/tsconfig.json").compilerOptions).not.toHaveProperty(
      "jsxImportSource",
    );

    expect(read("admin/tsconfig.json").compilerOptions).toMatchObject({
      jsx: "react-jsx",
      jsxImportSource: "preact",
    });

    expect(read("tests/tsconfig.json").compilerOptions).toMatchObject({
      jsx: "react-jsx",
      jsxImportSource: "preact",
    });
  });

  test("gives a namespace granted only some directories of another the JSX settings of those alone", async () => {
    const layered = {
      layers: ["src", "*"],
      domains: {
        ui: { public: true },
      },
    };

    const files = {
      "scripts/run.ts": "export const run = 1;\n",
      "src/a.ts": "export const a = 1;\n",
    };

    const scoped = await syncProject(
      {},
      {
        ...files,
        "scripts/.namespace.json": JSON.stringify({
          imports: {
            src: { relation: "surface", dirs: ["src"] },
          },
        }),
      },
      layered,
    );

    expect(
      scoped.read("scripts/tsconfig.json").compilerOptions,
    ).not.toHaveProperty("jsxImportSource");

    const whole = await syncProject({}, files, layered);

    expect(whole.read("scripts/tsconfig.json").compilerOptions).toMatchObject({
      jsxImportSource: "preact",
    });
  });

  test("gives a workspace the JSX settings of the environments its workspace dependency exposes", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ name: "root", type: "module" }),
      "tsconfig.json": "{}",
      "src/index.ts": "",
      "packages/ui/package.json": JSON.stringify({
        name: "ui",
        type: "module",
      }),
      "packages/ui/.workspace.json": JSON.stringify({
        environments: {
          src: {
            languages: preact(),
            execution: { syntax: "2026-10" },
          },
        },
        src: {
          exports: { ".": "src/Panel.tsx" },
        },
      }),
      "packages/ui/src/Panel.tsx": "export const Panel = () => <div />;\n",
      "packages/app/package.json": JSON.stringify({
        name: "app",
        type: "module",
        dependencies: { ui: "workspace:*" },
      }),
      "packages/app/.workspace.json": JSON.stringify({
        environments: {
          src: {
            execution: { syntax: "2026-10" },
          },
        },
      }),
      "packages/app/src/index.ts": 'export { Panel } from "ui";\n',
    });

    const config = createProjectConfig({
      root: project.root,
      raw: withSourceRuntime({
        workspaces: {
          globs: {
            "packages/*": { name: "{dir}" },
          },
        },
      }),
      configFile: undefined,
    });

    await syncTsconfigFiles(config);

    await config.context.filesystem.flush();

    expect(
      JSON.parse(project.read("packages/app/src/tsconfig.json"))
        .compilerOptions,
    ).toMatchObject({
      jsx: "react-jsx",
      jsxImportSource: "preact",
    });

    expect(
      JSON.parse(project.read("src/tsconfig.json")).compilerOptions,
    ).not.toHaveProperty("jsx");
  });

  test("fails when the environments an environment may import set different JSX flavours", async () => {
    await expect(
      syncProject({
        tests: {
          languages: [
            {
              name: "typescript",
              options: { tsx: "solid" },
            },
          ],
        },
      }),
    ).rejects.toThrow(/tests.*preact.*solid|tests.*solid.*preact/);
  });
});
