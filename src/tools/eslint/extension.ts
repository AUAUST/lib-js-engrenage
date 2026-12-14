import {
  conventionEntry,
  defaultSuppressionsFile,
  eslint,
  eslintIntegration,
} from "#tools/eslint/constants";
import type { Extension, FileLocation } from "#project/config";

// @debt the extension owns no config key, so its options come only from definer arguments
/**
 * Active when `eslint` is installed; owns the `eslint.conventions` slot and the
 * suppressions file, contributes the `apis` role and its VS Code integration,
 * runs ESLint in the gate and refuses new suppressions from agents.
 */
export default {
  name: "tools/eslint",
  when: {
    installed: eslint,
  },
  owns: {
    slots: {
      "eslint.conventions": {
        entry: conventionEntry,
      },
    },
    files: {
      "eslint-suppressions.json": {
        title: "ESLint",
        formatted: false,
        locate(): FileLocation {
          return { file: defaultSuppressionsFile };
        },
      },
    },
  },
  contributes: {
    "package.scripts": [
      // @debt repeats the `lint` command alias of `engrenage eslint` until scripts derive from command contributions (#385)
      {
        script: "lint",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage eslint");
        },
      },
      // @debt repeats the `lint:fix` command alias of `engrenage eslint:fix` until scripts derive from command contributions (#385)
      {
        script: "lint:fix",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage eslint:fix");
        },
      },
      // @debt repeats the `lint:suppress` command alias of `engrenage eslint:suppress` until scripts derive from command contributions (#385)
      {
        script: "lint:suppress",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage eslint:suppress");
        },
      },
    ],
    "vscode.integrations": [
      {
        ...eslintIntegration,
        derived: {
          async load() {
            const {
              resolveInfoRuleSettings,
            } = await import("#tools/eslint/operations/resolveInfoRuleSettings.ts");

            return resolveInfoRuleSettings;
          },
        },
      },
    ],
    "roles": [
      {
        name: "apis",
        async load() {
          const { apis } = await import("#tools/eslint/roles");

          return apis;
        },
        environments: ["src", "tests", "scripts", "tooling"],
      },
    ],
    "gate.steps": [
      {
        name: eslint,
        stage: "fixes",
        audience: "agents",
        async load() {
          const {
            fixWithEslint,
          } = await import("#tools/eslint/operations/fixWithEslint.ts");

          return fixWithEslint;
        },
        check: {
          async load() {
            const {
              checkWithEslint,
            } = await import("#tools/eslint/operations/checkWithEslint.ts");

            return checkWithEslint;
          },
        },
      },
      {
        name: "eslint suppressions",
        stage: "checks",
        audience: "agents",
        async load() {
          const {
            checkSuppressions,
          } = await import("#tools/eslint/operations/checkSuppressions.ts");

          return checkSuppressions;
        },
      },
    ],
  },
} satisfies Extension;
