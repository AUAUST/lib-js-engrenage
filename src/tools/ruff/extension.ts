import { pythonLanguage } from "#project/languages/constants";
import {
  perFileIgnoreEntry,
  ruff,
  ruffIntegration,
  ruffToolchains,
} from "#tools/ruff/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active while an active environment selects Python; owns the `ruff` config key,
 * the `ruff.ignores` slot, each Python directory's `ruff.toml`, which it syncs,
 * and Ruff's caches; contributes the `ruff` command, its toolchain entries, its
 * gate steps, import cycles checked for agents only, and VS Code integration.
 */
export default {
  name: "tools/ruff",
  when: {
    language: pythonLanguage,
  },
  owns: {
    slots: {
      "ruff.ignores": { entry: perFileIgnoreEntry },
    },
    keys: {
      ruff: {
        scope: "project",
        input: "ruff",
        async load() {
          const {
            ruffSection,
          } = await import("#tools/ruff/config/sections/ruffSection.ts");

          return ruffSection;
        },
      },
    },
    files: {
      "ruff.config": {
        title: "Ruff",
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listRuffConfigFiles,
          } = await import("#tools/ruff/operations/listRuffConfigFiles.ts");

          const globs = await listRuffConfigFiles(config);

          return globs.length === 0 ? undefined : { globs };
        },
      },
      "ruff.cache": {
        title: "Ruff caches",
        committed: false,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listRuffCacheGlobs,
          } = await import("#tools/ruff/operations/listRuffCacheGlobs.ts");

          const globs = await listRuffCacheGlobs(config);

          return globs.length === 0 ? undefined : { globs };
        },
      },
    },
  },
  contributes: {
    "languages.toolchains": ruffToolchains,
    "vscode.integrations": [ruffIntegration],
    "cli.commands": [
      {
        name: ruff,
        async load() {
          const {
            createRuffCommand,
          } = await import("#tools/ruff/operations/createRuffCommand.ts");

          return createRuffCommand();
        },
      },
    ],
    "sync.targets": [
      {
        name: ruff,
        stage: "write",
        async load() {
          const {
            syncRuffConfig,
          } = await import("#tools/ruff/setup/syncRuffConfig.ts");

          return syncRuffConfig;
        },
      },
      {
        name: `${ruff} pyproject`,
        stage: "check",
        async load() {
          const {
            checkRuffPyproject,
          } = await import("#tools/ruff/setup/checkRuffPyproject.ts");

          return checkRuffPyproject;
        },
      },
    ],
    "gate.steps": [
      {
        name: ruff,
        stage: "fixes",
        audience: "everyone",
        async load() {
          const {
            fixWithRuff,
          } = await import("#tools/ruff/operations/fixWithRuff.ts");

          return fixWithRuff;
        },
        check: {
          async load() {
            const {
              checkWithRuff,
            } = await import("#tools/ruff/operations/checkWithRuff.ts");

            return checkWithRuff;
          },
        },
        selects: {
          async load() {
            const {
              selectRuffFiles,
            } = await import("#tools/ruff/operations/selectRuffFiles.ts");

            return selectRuffFiles;
          },
        },
      },
      {
        name: `${ruff} imports`,
        stage: "checks",
        audience: "agents",
        async load() {
          const {
            checkPythonImports,
          } = await import("#tools/ruff/operations/checkPythonImports.ts");

          return checkPythonImports;
        },
        check: {
          async load() {
            const {
              checkPythonImports,
            } = await import("#tools/ruff/operations/checkPythonImports.ts");

            return checkPythonImports;
          },
        },
        selects: {
          async load() {
            const {
              selectRuffFiles,
            } = await import("#tools/ruff/operations/selectRuffFiles.ts");

            return selectRuffFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
