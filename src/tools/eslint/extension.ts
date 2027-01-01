import { eslint } from "#constants";
import {
  defaultSuppressionsFile,
  eslintIntegration,
  packEntry,
  packRulesFile,
} from "#tools/eslint/constants";
import type { Extension, FileLocation } from "#project/config";
import type { RoleRules, StructureRules } from "#tools/eslint/types";

async function loadStructureRules() {
  const {
    structureRulesSchema,
  } = await import("#tools/eslint/config/schemas/structureRulesSchema.ts");

  return structureRulesSchema;
}

async function loadSuppressionsCheck() {
  const {
    checkSuppressions,
  } = await import("#tools/eslint/operations/checkSuppressions.ts");

  return checkSuppressions;
}

// @debt the extension owns no config key, so its options come only from definer arguments
/**
 * Active when `eslint` is installed; owns the `eslint.packs` slot, the
 * suppressions file and the types of the rules packs hold, contributes the `apis`
 * role, the `rules` field of roles, namespaces and domains and its VS Code
 * integration, runs ESLint in the gate and refuses new suppressions from agents.
 */
export default {
  name: "tools/eslint",
  when: {
    installed: eslint,
  },
  batiment: {
    name: "tools/eslint",
    contributes: {
      fields: [
        {
          name: "rules",
          member: "role",
          async load() {
            const {
              roleRulesSchema,
            } = await import("#tools/eslint/config/schemas/roleRulesSchema.ts");

            return roleRulesSchema;
          },
        },
        {
          name: "rules",
          member: "namespace",
          load: loadStructureRules,
        },
        {
          name: "rules",
          member: "domain",
          load: loadStructureRules,
        },
      ],
    },
  },
  owns: {
    slots: {
      "eslint.packs": {
        loadedNames: true,
        packages: { path: eslint },
        entry: packEntry,
      },
    },
    files: {
      [packRulesFile]: {
        title: "ESLint rule types",
        generated: true,
        formatted: false,
        linted: false,
        locate(): FileLocation {
          return { file: packRulesFile };
        },
      },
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
      // @debt repeats the `lint` command alias of `engrenage eslint`
      {
        script: "lint",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage eslint");
        },
      },
      // @debt repeats the `lint:fix` command alias of `engrenage eslint:fix`
      {
        script: "lint:fix",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage eslint:fix");
        },
      },
      // @debt repeats the `lint:suppress` command alias of `engrenage eslint:suppress`
      {
        script: "lint:suppress",
        stage: "main",
        load() {
          return () => Promise.resolve("engrenage eslint:suppress");
        },
      },
      {
        // @debt repeats the `lintScript` of `tools/github`, whose CI workflow runs the script
        script: "ci:lint",
        stage: "main",
        async load() {
          const {
            resolveLintJobCommand,
          } = await import("#tools/eslint/operations/resolveLintJobCommand.ts");

          return resolveLintJobCommand;
        },
      },
    ],
    "sync.targets": [
      {
        name: "eslint rule types",
        stage: "write",
        async load() {
          const {
            syncPackRuleTypes,
          } = await import("#tools/eslint/setup/syncPackRuleTypes.ts");

          return syncPackRuleTypes;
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
        checkedAtDelivery: true,
        stop: {
          async load() {
            const {
              checkFilesWithEslint,
            } = await import("#tools/eslint/operations/checkFilesWithEslint.ts");

            return checkFilesWithEslint;
          },
        },
        selects: {
          async load() {
            const {
              selectLintedFiles,
            } = await import("#tools/eslint/operations/selectLintedFiles.ts");

            return selectLintedFiles;
          },
        },
      },
      {
        name: "eslint suppressions",
        stage: "checks",
        audience: "agents",
        load: loadSuppressionsCheck,
        stop: { load: loadSuppressionsCheck },
      },
    ],
  },
} satisfies Extension;

declare global {
  namespace Batiment {
    interface RoleFields {
      /**
       * ESLint rules applied to the role's files, never to those of its nested
       * roles; each value is an entry of a registered rule.
       *
       * @default none
       */
      rules: { input: RoleRules | undefined; value: RoleRules | undefined };
    }

    interface NamespaceFields {
      /**
       * ESLint rules applied to every file the namespace holds, the rules of its
       * domains winning; each value is an entry of a registered rule.
       *
       * @default none
       */
      rules: {
        input: StructureRules | undefined;
        value: StructureRules | undefined;
      };
    }

    interface DomainFields {
      /**
       * ESLint rules applied to every file of the domain and its sub-domains,
       * whose own win; each value is an entry of a registered rule.
       *
       * @default none
       */
      rules: {
        input: StructureRules | undefined;
        value: StructureRules | undefined;
      };
    }
  }
}
