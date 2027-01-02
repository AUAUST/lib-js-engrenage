import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTsdownProject } from "#tests/helpers/createTsdownProject.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";

describe("createTsdownConfig", () => {
  describe("target", () => {
    test("targets the browsers and the Node minimum of the baseline", async () => {
      const project = createTsdownProject({
        config: {
          environments: {
            src: {
              execution: { syntax: "2026-10" },
            },
          },
        },
      });

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).target,
      ).toEqual([
        "chrome123",
        "edge123",
        "firefox124",
        "safari17.4",
        "ios17.4",
        "node22",
      ]);
    });

    test("targets the Node major of the src registration's syntax", async () => {
      const project = createTsdownProject({
        config: {
          environments: {
            src: {
              execution: { globals: "node", syntax: 24 },
            },
          },
        },
      });

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).target,
      ).toEqual(["node24"]);
    });

    test("ignores engines.node", async () => {
      const config = {
        environments: {
          src: {
            execution: { globals: "node", syntax: 24 },
          },
        },
      };

      const withEngines = createTsdownProject({
        config,
        manifest: {
          engines: { node: ">=18" },
        },
      });

      const without = createTsdownProject({ config });

      expect(
        (
          await createTsdownConfig(await loadConfig(withEngines.root), {
            ci: false,
          })
        ).target,
      ).toEqual(
        (
          await createTsdownConfig(await loadConfig(without.root), {
            ci: false,
          })
        ).target,
      );
    });

    describe("with environments of several runtimes", () => {
      const environments = {
        src: {
          dirs: ["src"],
          execution: { globals: "node", syntax: 24 },
        },
        page: {
          preset: "src",
          dirs: ["page"],
          execution: { globals: "browser", syntax: "2026-10" },
        },
      };

      async function resolveTarget(
        config: Record<string, unknown>,
        files: Record<string, string>,
        manifest: Record<string, unknown> = {},
      ) {
        const project = createTsdownProject({
          config: {
            preset: "library",
            environments,
            ...config,
          },
          files: {
            "src/server/index.ts": "export {};\n",
            "page/widget/index.ts": "export {};\n",
            ...files,
          },
          manifest,
          compilerOptions: {
            paths: {},
          },
        });

        const { target } = await createTsdownConfig(
          await loadConfig(project.root),
          { ci: false },
        );

        return target;
      }

      const dirs = ["src", "page"];

      test("targets the only one holding a package entry", async () => {
        expect(
          await resolveTarget(
            {
              src: { dirs },
            },
            {
              "src/server/entry.ts": "export {};\n",
            },
          ),
        ).toEqual(["node24"]);
      });

      test("targets the one holding the entries of a workspace", async () => {
        const project = createTsdownProject({
          config: {
            workspaces: {
              globs: {
                "packages/kit": { name: "@scope/kit" },
              },
            },
          },
          files: {
            "pnpm-workspace.yaml": "packages:\n  - packages/kit\n",
            "packages/kit/package.json": JSON.stringify({
              name: "@scope/kit",
              type: "module",
            }),
            "packages/kit/tsconfig.json": JSON.stringify({
              compilerOptions: {
                outDir: "dist",
                paths: { "@scope/kit": ["./page/widget/index.ts"] },
              },
            }),
            "packages/kit/.workspace.json": JSON.stringify({
              preset: "library",
              environments,
              src: { dirs },
            }),
            "packages/kit/src/index.ts": "export {};\n",
            "packages/kit/page/widget/index.ts": "export {};\n",
          },
        });

        const root = await loadConfig(project.root);

        const { target } = await createTsdownConfig(
          await root.context.scope("packages/kit"),
          { ci: false },
        );

        expect(target).toContain("chrome123");
      });

      test.each([
        [
          "an entry file",
          {
            src: { dirs },
          },
          {
            "page/widget/entry.ts": "export {};\n",
          },
        ],
        [
          "src.exports",
          {
            src: {
              dirs,
              exports: { "./widget": "page/widget/index.ts" },
            },
          },
          {},
        ],
      ])(
        "refuses a second one holding an entry through %s",
        async (_, config, files) => {
          await expect(
            resolveTarget(config, {
              "src/server/entry.ts": "export {};\n",
              ...files,
            }),
          ).rejects.toThrow(
            /environments (?:src and page|page and src) hold package entries/,
          );
        },
      );

      test("sets no target for commands alone", async () => {
        expect(
          await resolveTarget(
            {
              src: { dirs },
            },
            {
              "bin/run.ts": "export {};\n",
            },
          ),
        ).toBeUndefined();
      });
    });
  });
});
