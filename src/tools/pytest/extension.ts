import { pythonLanguage } from "#project/languages/constants";
import {
  pytest,
  pytestRuffRules,
  pytestToolchain,
} from "#tools/pytest/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active while an active environment selects Python; owns the `pytest` config
 * key, each Python directory's `pytest.toml`, which it syncs, and pytest's
 * caches; contributes the `pytest` command, its toolchain entry, its gate step
 * and the Ruff rules its idioms break, ignored on the files it collects.
 */
export default {
  name: "tools/pytest",
  when: {
    language: pythonLanguage,
  },
  owns: {
    keys: {
      pytest: {
        scope: "project",
        input: "pytest",
        async load() {
          const {
            pytestSection,
          } = await import("#tools/pytest/config/sections/pytestSection.ts");

          return pytestSection;
        },
      },
    },
    files: {
      "pytest.config": {
        title: "pytest",
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listPytestConfigFiles,
          } = await import("#tools/pytest/operations/listPytestConfigFiles.ts");

          const globs = await listPytestConfigFiles(config);

          return globs.length === 0 ? undefined : { globs };
        },
      },
      "pytest.cache": {
        title: "pytest caches",
        committed: false,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listPytestCacheGlobs,
          } = await import("#tools/pytest/operations/listPytestCacheGlobs.ts");

          const globs = await listPytestCacheGlobs(config);

          return globs.length === 0 ? undefined : { globs };
        },
      },
    },
  },
  contributes: {
    "languages.toolchains": [pytestToolchain],
    "ruff.ignores": [
      {
        name: pytest,
        rules: pytestRuffRules,
        async load() {
          const {
            listPytestFiles,
          } = await import("#tools/pytest/operations/listPytestFiles.ts");

          return listPytestFiles;
        },
      },
    ],
    "cli.commands": [
      {
        name: pytest,
        async load() {
          const {
            createPytestCommand,
          } = await import("#tools/pytest/operations/createPytestCommand.ts");

          return createPytestCommand();
        },
      },
    ],
    "sync.targets": [
      {
        name: pytest,
        stage: "write",
        async load() {
          const {
            syncPytestConfig,
          } = await import("#tools/pytest/setup/syncPytestConfig.ts");

          return syncPytestConfig;
        },
      },
      {
        name: `${pytest} pyproject`,
        stage: "check",
        async load() {
          const {
            checkPytestPyproject,
          } = await import("#tools/pytest/setup/checkPytestPyproject.ts");

          return checkPytestPyproject;
        },
      },
    ],
    "gate.steps": [
      {
        name: pytest,
        stage: "checks",
        audience: "everyone",
        async load() {
          const {
            checkWithPytest,
          } = await import("#tools/pytest/operations/checkWithPytest.ts");

          return checkWithPytest;
        },
        check: {
          async load() {
            const {
              checkWithPytest,
            } = await import("#tools/pytest/operations/checkWithPytest.ts");

            return checkWithPytest;
          },
        },
        selects: {
          async load() {
            const {
              selectPytestFiles,
            } = await import("#tools/pytest/operations/selectPytestFiles.ts");

            return selectPytestFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
