import { vitest } from "#constants";
import type { Extension } from "#project/config";

// @debt the extension owns no config key, so its options come only from definer arguments
/**
 * Active when `vitest` is installed; runs the changed files' tests in the agents'
 * gate and the whole suite in `gate --all`.
 */
export default {
  name: "tools/vitest",
  when: {
    installed: vitest,
  },
  contributes: {
    "package.scripts": [
      {
        script: "build",
        stage: "verify",
        async load() {
          const {
            resolveDistTestCommand,
          } = await import("#tools/vitest/operations/resolveDistTestCommand.ts");

          return resolveDistTestCommand;
        },
      },
      {
        script: "test",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage vitest");
        },
      },
      {
        // @debt repeats the `testScript` of `tools/github`, whose CI workflow runs the script
        script: "ci:test",
        stage: "main",
        async load() {
          const {
            resolveShardedTestCommand,
          } = await import("#tools/vitest/operations/resolveShardedTestCommand.ts");

          return resolveShardedTestCommand;
        },
      },
      {
        script: "coverage",
        stage: "main",
        async load() {
          const {
            resolveCoverageCommand,
          } = await import("#tools/vitest/operations/resolveCoverageCommand.ts");

          return resolveCoverageCommand;
        },
      },
    ],
    "gate.steps": [
      {
        name: vitest,
        stage: "checks",
        audience: "agents",
        exclusive: true,
        async load() {
          const {
            runGateTests,
          } = await import("#tools/vitest/operations/runGateTests.ts");

          return runGateTests;
        },
        check: {
          async load() {
            const {
              checkWithVitest,
            } = await import("#tools/vitest/operations/checkWithVitest.ts");

            return checkWithVitest;
          },
        },
        selects: {
          async load() {
            const {
              selectTestFiles,
            } = await import("#tools/vitest/operations/selectTestFiles.ts");

            return selectTestFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
