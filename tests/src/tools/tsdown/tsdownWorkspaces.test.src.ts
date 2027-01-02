import { build } from "tsdown";
import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTsdownProject } from "#tests/helpers/createTsdownProject.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";

describe("createTsdownConfig with workspaces", () => {
  test("leaves a declared workspace's files out of the root entries", async () => {
    const project = createTsdownProject({
      config: {
        workspaces: {
          globs: {
            app: { name: "app" },
          },
        },
      },
      files: {
        "pnpm-workspace.yaml": "packages:\n  - app\n",
        "app/.workspace.json": "{}",
        "app/package.json": JSON.stringify({ name: "app", type: "module" }),
        "app/src/index.ts": "export {};\n",
      },
    });

    const {
      entry,
    } = await createTsdownConfig(await loadConfig(project.root), { ci: false });

    expect(entry).toEqual({ index: "src/index.ts" });
  });

  describe("defines the globals of the workspaces it imports", () => {
    function createImportingProject(own: Record<string, unknown>) {
      const environments = {
        src: {
          execution: { syntax: "2026-10" },
        },
      };

      return createTsdownProject({
        config: {
          workspaces: {
            globs: {
              "packages/*": { name: "{dir}" },
            },
          },
        },
        files: {
          "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
          "packages/b/package.json": JSON.stringify({
            name: "b",
            type: "module",
          }),
          "packages/b/.workspace.json": JSON.stringify({
            environments,
            define: {
              values: { flag: true },
            },
            src: {
              exports: { ".": "src/index.ts" },
            },
          }),
          "packages/b/tsconfig.json": JSON.stringify({
            compilerOptions: { outDir: "dist" },
          }),
          "packages/b/src/index.ts": "export const read = () => flag;\n",
          "packages/a/package.json": JSON.stringify({
            name: "a",
            type: "module",
            devDependencies: { b: "workspace:*" },
          }),
          "packages/a/.workspace.json": JSON.stringify({
            environments,
            define: { values: own },
          }),
          "packages/a/tsconfig.json": JSON.stringify({
            compilerOptions: {
              outDir: "dist",
              paths: { b: ["../b/src/index.ts"] },
            },
          }),
          "packages/a/src/index.ts": 'export { read } from "b";\n',
        },
      });
    }

    async function createAppConfig(root: string) {
      const config = await loadConfig(root);

      return createTsdownConfig(await config.context.scope("packages/a"), {
        ci: false,
      });
    }

    test("builds an imported workspace's global into the importer's output", async () => {
      const project = createImportingProject({});

      await build({
        ...(await createAppConfig(project.root)),
        config: false,
        logLevel: "silent",
      });

      const output = project.read("packages/a/dist/index.mjs");

      expect(output).toMatch(/=>\s*(?:true|!0)/);

      expect(output).not.toContain("flag");
    });

    test("defines the importer's own value over the imported workspace's", async () => {
      const project = createImportingProject({ flag: false });

      const { define } = await createAppConfig(project.root);

      expect(define).toEqual({ flag: "false" });
    });

    test("defines none of a workspace it does not import", async () => {
      const project = createImportingProject({});

      const config = await loadConfig(project.root);

      const { define } = await createTsdownConfig(
        await config.context.scope("packages/b"),
        { ci: false },
      );

      expect(define).toEqual({ flag: "true" });

      const { define: root } = await createTsdownConfig(config, { ci: false });

      expect(root).toEqual({});
    });
  });
});
