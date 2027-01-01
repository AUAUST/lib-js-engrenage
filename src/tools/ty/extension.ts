import { pythonLanguage } from "#project/languages/constants";
import { ty, tyIntegration, tyToolchain } from "#tools/ty/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active while an active environment selects Python; owns the `ty` config key
 * and each Python directory's `ty.toml`, which it syncs; contributes the `ty`
 * command, its toolchain entry, its gate step and its VS Code integration.
 */
export default {
  name: "tools/ty",
  when: {
    language: pythonLanguage,
  },
  owns: {
    keys: {
      ty: {
        scope: "project",
        input: "ty",
        async load() {
          const {
            tySection,
          } = await import("#tools/ty/config/sections/tySection.ts");

          return tySection;
        },
      },
    },
    files: {
      "ty.config": {
        title: "ty",
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listTyConfigFiles,
          } = await import("#tools/ty/operations/listTyConfigFiles.ts");

          const globs = await listTyConfigFiles(config);

          return globs.length === 0 ? undefined : { globs };
        },
      },
    },
  },
  contributes: {
    "languages.toolchains": [tyToolchain],
    "vscode.integrations": [tyIntegration],
    "cli.commands": [
      {
        name: ty,
        async load() {
          const {
            createTyCommand,
          } = await import("#tools/ty/operations/createTyCommand.ts");

          return createTyCommand();
        },
      },
    ],
    "sync.targets": [
      {
        name: ty,
        stage: "write",
        async load() {
          const {
            syncTyConfig,
          } = await import("#tools/ty/setup/syncTyConfig.ts");

          return syncTyConfig;
        },
      },
      {
        name: `${ty} pyproject`,
        stage: "check",
        async load() {
          const {
            checkTyPyproject,
          } = await import("#tools/ty/setup/checkTyPyproject.ts");

          return checkTyPyproject;
        },
      },
    ],
    "gate.steps": [
      {
        name: ty,
        stage: "checks",
        audience: "everyone",
        async load() {
          const {
            checkWithTy,
          } = await import("#tools/ty/operations/checkWithTy.ts");

          return checkWithTy;
        },
        check: {
          async load() {
            const {
              checkWithTy,
            } = await import("#tools/ty/operations/checkWithTy.ts");

            return checkWithTy;
          },
        },
        selects: {
          async load() {
            const {
              selectTyFiles,
            } = await import("#tools/ty/operations/selectTyFiles.ts");

            return selectTyFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
