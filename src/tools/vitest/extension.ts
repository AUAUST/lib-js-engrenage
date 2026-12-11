import { vitest } from "#tools/vitest/constants";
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
      },
    ],
  },
} satisfies Extension;
