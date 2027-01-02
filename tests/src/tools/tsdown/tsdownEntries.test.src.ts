import { describe, expect, test } from "vitest";

import { createRolePreset } from "#batiment/roles";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { index } from "#project/roles";
import { packageSubpaths } from "#tests/constants.ts";
import { createTsdownProject } from "#tests/helpers/createTsdownProject.ts";
import { createTsdownConfig } from "#tools/tsdown/operations/createTsdownConfig.ts";

describe("createTsdownConfig entries", () => {
  describe("exposed files", () => {
    function createExposingProject(
      config: Record<string, unknown>,
      files: Readonly<Record<string, string>> = {},
    ) {
      return createTsdownProject({
        config,
        compilerOptions: packageSubpaths,
        files: {
          "src/alpha/index.ts": "export {};\n",
          "src/alpha/constants.ts": "export {};\n",
          ...files,
        },
      });
    }

    test("builds the same entries from src.exports as from the equivalent paths", async () => {
      const project = createExposingProject({
        src: {
          exports: { ".": "src/index.ts", "./*": "src/*/index.ts" },
        },
      });

      const fromExports = createTsdownConfig(await loadConfig(project.root), {
        ci: false,
      });

      const fromPaths = createTsdownConfig(
        await loadConfig(createExposingProject({}).root),
        { ci: false },
      );

      expect((await fromExports).entry).toEqual({
        "index": "src/index.ts",
        "alpha/index": "src/alpha/index.ts",
      });

      expect((await fromExports).entry).toEqual((await fromPaths).entry);
    });

    test("restricts the entries to src.exports when declared", async () => {
      const project = createExposingProject({
        src: {
          exports: {
            ".": "src/index.ts",
            "./alpha/constants": "src/alpha/constants.ts",
          },
        },
      });

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).entry,
      ).toEqual({
        "index": "src/index.ts",
        "alpha/constants": "src/alpha/constants.ts",
      });
    });

    test("builds the barrel of a subpath role with an index", async () => {
      const project = createExposingProject(
        {
          src: {
            roles: [
              index(),
              createRolePreset({
                name: "models",
                index: true,
                public: true,
                subpath: true,
              })(),
            ],
          },
        },
        {
          "src/models/index.ts": "export {};\n",
        },
      );

      expect(
        (
          await createTsdownConfig(await loadConfig(project.root), {
            ci: false,
          })
        ).entry,
      ).toMatchObject({ models: "src/models/index.ts" });
    });

    test("builds the commands from bin.entries", async () => {
      const project = createExposingProject(
        {
          bin: {
            entries: { tool: "bin/tool/executable.ts" },
          },
        },
        {
          "bin/tool/executable.ts": "export {};\n",
          "bin/other.ts": "export {};\n",
        },
      );

      expect(
        await createTsdownConfig(await loadConfig(project.root), {
          ci: false,
        }),
      ).toMatchObject({
        entry: { "bin/tool": "bin/tool/executable.ts" },
        exports: { exclude: ["bin/tool"] },
      });
    });

    test("passes data.exports to tsdown's custom exports", async () => {
      const project = createExposingProject({
        data: {
          exports: { "./presets/*.json": "data/presets/*.json" },
        },
      });

      expect(
        await createTsdownConfig(await loadConfig(project.root), {
          ci: false,
        }),
      ).toMatchObject({
        exports: {
          customExports: {
            "./presets/*.json": "./data/presets/*.json",
          },
        },
      });
    });

    test("rejects a subpath exposed by both src and data", async () => {
      const project = createExposingProject({
        data: {
          exports: { "./alpha": "data/alpha.json" },
        },
      });

      const config = await loadConfig(project.root);

      await expect(() => {
        return createTsdownConfig(config, { ci: false });
      }).rejects.toThrow(
        /Subpath '\.\/alpha' is exposed by both src .* and data\.exports/,
      );
    });
  });
});
