import { constantsRoleName } from "#batiment/roles/constants";
import type { Extension } from "#project/config";

const shippedFiles = ["files.code.published", "files.scripts"] as const;

/**
 * Contributes engrenage's own lint rules, the project defaults, as packs.
 */
export default {
  name: "@auaust/engrenage",
  contributes: {
    "eslint.packs": [
      {
        ruleFiles: {
          "engrenage/doc-required": {
            files: ["files.src"],
          },
          "engrenage/documented": {
            files: ["files.src"],
          },
          "engrenage/forbidden-members": {
            ignores: ["files.test"],
          },
          "engrenage/max-lines": {
            ignores: ["files.test", "files.generated"],
          },
          "engrenage/max-lines-per-function": {
            ignores: ["files.test"],
          },
          "engrenage/max-lines-per-test-file": {
            files: ["files.test"],
            ignores: ["files.generated"],
          },
          "engrenage/max-private-members": {
            ignores: ["files.test"],
          },
          "engrenage/no-await-expression-member": {
            ignores: ["files.test"],
          },
          "engrenage/no-confusing-void-expression": {
            ignores: ["files.test"],
          },
          "engrenage/no-pointless-dynamic-import": {
            files: shippedFiles,
          },
          "engrenage/no-unnecessary-type-parameters": {
            files: ["files.code"],
          },
          "engrenage/no-zod-classic": {
            files: shippedFiles,
          },
          "engrenage/no-zod-namespace": {
            files: shippedFiles,
          },
          "engrenage/prefer-top-level-await": {
            ignores: ["files.test"],
          },
          "engrenage/prefer-valued-return": {
            files: ["files.code"],
          },
        },
        rulesBeside: {
          "toolkit/prefer-type-guard": {
            "engrenage/no-runtime-typeof": [
              "error",
              {
                ignore: [
                  "bigint",
                  "boolean",
                  "function",
                  "number",
                  "string",
                  "symbol",
                ],
              },
            ],
            "engrenage/no-typeof-undefined": "off",
          },
        },
        rulesByRole: {
          [constantsRoleName]: {
            "engrenage/forbidden-members": [
              "error",
              {
                kinds: ["functions", "classes"],
              },
            ],
            "engrenage/max-lines": "off",
          },
        },
        async load() {
          const {
            createDefaultsPlugin,
          } = await import("#tools/eslint/defaults/operations/createDefaultsPlugin.ts");

          return createDefaultsPlugin;
        },
      },
    ],
  },
} satisfies Extension;
