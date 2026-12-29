import { raw } from "@auaust/toolkit/string";

import { replaceRule } from "#tools/eslint/defaults/utils/replaceRule.ts";
import type { RuleFacts } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

/**
 * Creates the rules replacing an upstream one with other default options
 * alone, by name.
 */
export function createUpstreamRules({ format }: RuleFacts) {
  return {
    "adjacent-overload-signatures": replaceRule(
      "@typescript-eslint/adjacent-overload-signatures",
    ),
    "await-thenable": replaceRule(
      "@typescript-eslint/await-thenable",
      [{ allowMixedPromiseArrays: true }],
      { typeAware: true },
    ),
    "cognitive-complexity": replaceRule("sonarjs/cognitive-complexity", [
      format.maxCognitiveComplexity,
    ]),
    "consistent-generic-constructors": replaceRule(
      "@typescript-eslint/consistent-generic-constructors",
      ["constructor"],
    ),
    "consistent-type-assertions": replaceRule(
      "@typescript-eslint/consistent-type-assertions",
      [
        {
          assertionStyle: "as",
          objectLiteralTypeAssertions: "allow",
          arrayLiteralTypeAssertions: "allow",
        },
      ],
    ),
    "consistent-type-imports": replaceRule(
      "@typescript-eslint/consistent-type-imports",
      [{ fixStyle: "inline-type-imports" }],
    ),
    "curly": replaceRule("curly", ["all"]),
    "logical-assignment-operators": replaceRule(
      "logical-assignment-operators",
      ["always", { enforceForIfStatements: true }],
    ),
    "max-lines": replaceRule("max-lines", [
      {
        max: format.maxFileLines,
        skipBlankLines: true,
        skipComments: true,
      },
    ]),
    "max-lines-per-function": replaceRule("max-lines-per-function", [
      {
        max: format.maxFunctionLines,
        skipBlankLines: true,
        skipComments: true,
      },
    ]),
    "method-signature-style": replaceRule(
      "@typescript-eslint/method-signature-style",
      ["method"],
    ),
    "name-replacements": replaceRule("unicorn/name-replacements", [
      {
        checkFilenames: false,
        replacements: {
          arg: false,
          args: false,
          dev: false,
          dir: false,
          dirs: false,
          dist: false,
          doc: false,
          docs: false,
          env: false,
          fn: false,
          func: { fn: true, function: false },
          mod: false,
          num: false,
          param: false,
          params: false,
          pkg: false,
          proto: false,
          str: false,
          utils: false,
        },
      },
    ]),
    "no-async-iterator-callback": replaceRule(
      "unicorn/no-async-iterator-callback",
    ),
    "no-async-promise-finally": replaceRule("unicorn/no-async-promise-finally"),
    "no-await-expression-member": replaceRule(
      "unicorn/no-await-expression-member",
    ),
    "no-await-in-promise-methods": replaceRule(
      "unicorn/no-await-in-promise-methods",
    ),
    "no-commonjs": replaceRule("import-x/no-commonjs", [
      { allowRequire: true },
    ]),
    "no-confusing-void-expression": replaceRule(
      "@typescript-eslint/no-confusing-void-expression",
      [{ ignoreVoidOperator: true }],
      { typeAware: true },
    ),
    "no-duplicates": replaceRule("import-x/no-duplicates", [
      { "prefer-inline": true },
    ]),
    "no-else-return": replaceRule("no-else-return", [{ allowElseIf: false }]),
    "no-extraneous-class": replaceRule(
      "@typescript-eslint/no-extraneous-class",
    ),
    "no-fallthrough": replaceRule("no-fallthrough", [
      { reportUnusedFallthroughComment: true },
    ]),
    "no-floating-promises": replaceRule(
      "@typescript-eslint/no-floating-promises",
      [],
      { typeAware: true },
    ),
    "no-identical-functions": replaceRule("sonarjs/no-identical-functions"),
    "no-import-type-side-effects": replaceRule(
      "@typescript-eslint/no-import-type-side-effects",
    ),
    "no-inferrable-types": replaceRule(
      "@typescript-eslint/no-inferrable-types",
    ),
    "no-invalid-void-type": replaceRule(
      "@typescript-eslint/no-invalid-void-type",
      [
        {
          allowAsThisParameter: true,
          allowInGenericTypeArguments: true,
        },
      ],
    ),
    "no-loose-equal": replaceRule("eqeqeq", ["smart"]),
    "no-misused-promises": replaceRule(
      "@typescript-eslint/no-misused-promises",
      [{ checksVoidReturn: false }],
      { typeAware: true },
    ),
    "no-multiple-promise-resolver-calls": replaceRule(
      "unicorn/no-multiple-promise-resolver-calls",
    ),
    "no-promise-executor-return": replaceRule("no-promise-executor-return"),
    "no-single-promise-in-promise-methods": replaceRule(
      "unicorn/no-single-promise-in-promise-methods",
    ),
    "no-thenable": replaceRule("unicorn/no-thenable"),
    "no-typeof-undefined": replaceRule("unicorn/no-typeof-undefined"),
    "no-unneeded-ternary": replaceRule("no-unneeded-ternary"),
    "no-unsafe-promise-all-settled-values": replaceRule(
      "unicorn/no-unsafe-promise-all-settled-values",
    ),
    "no-unused-imports": replaceRule("unused-imports/no-unused-imports"),
    "no-unused-vars": replaceRule("unused-imports/no-unused-vars", [
      {
        args: "after-used",
        caughtErrors: "none",
        argsIgnorePattern: raw`^(?:_|(?:ignored|unused)(?:[A-Z\d_]|$))`,
        ignoreRestSiblings: true,
      },
    ]),
    "no-useless-promise-resolve-reject": replaceRule(
      "unicorn/no-useless-promise-resolve-reject",
    ),
    "no-useless-undefined": replaceRule("unicorn/no-useless-undefined"),
    "numeric-separators-style": replaceRule(
      "unicorn/numeric-separators-style",
      [
        {
          binary: {
            groupLength: 4,
            minimumDigits: 8,
          },
          hexadecimal: {
            onlyIfContainsSeparator: true,
          },
          number: {
            minimumDigits: 5,
            groupLength: 3,
            fractionGroupLength: 5,
          },
        },
      ],
    ),
    "object-shorthand": replaceRule(
      "object-shorthand",
      ["always", { avoidQuotes: true }],
      { ignoredMessages: ["expectedLiteralMethodLongform"] },
    ),
    "operator-assignment": replaceRule("operator-assignment", ["always"]),
    "prefer-const": replaceRule("prefer-const", [{ destructuring: "all" }]),
    "prefer-function-declaration": replaceRule("func-style", [
      "declaration",
      { allowTypeAnnotation: true, allowArrowFunctions: true },
    ]),
    "prefer-function-type": replaceRule(
      "@typescript-eslint/prefer-function-type",
    ),
    "prefer-node-protocol": replaceRule("unicorn/prefer-node-protocol"),
    "prefer-object-spread": replaceRule("prefer-object-spread"),
    "prefer-optional-chain": replaceRule(
      "@typescript-eslint/prefer-optional-chain",
      [],
      { typeAware: true },
    ),
    "prefer-promise-static-methods": replaceRule(
      "unicorn/prefer-promise-static-methods",
    ),
    "prefer-readonly": replaceRule("@typescript-eslint/prefer-readonly", [], {
      typeAware: true,
    }),
    "prefer-top-level-await": replaceRule("unicorn/prefer-top-level-await"),
    "prefer-type-literal-last": replaceRule("unicorn/prefer-type-literal-last"),
    "return-await": replaceRule(
      "@typescript-eslint/return-await",
      ["error-handling-correctness-only"],
      { typeAware: true, ignoredMessages: ["nonPromiseAwait"] },
    ),
    "sort-named-exports": replaceRule("perfectionist/sort-named-exports", [
      { type: "natural", groups: ["value-export", "type-export"] },
    ]),
    "sort-named-imports": replaceRule("perfectionist/sort-named-imports", [
      { type: "natural", groups: ["value-import", "type-import"] },
    ]),
    "switch-case-braces": replaceRule("unicorn/switch-case-braces", ["always"]),
    "switch-exhaustiveness-check": replaceRule(
      "@typescript-eslint/switch-exhaustiveness-check",
      [
        {
          allowDefaultCaseForExhaustiveSwitch: true,
          considerDefaultExhaustiveForUnions: true,
          requireDefaultForNonUnion: false,
          defaultCaseCommentPattern: raw`[Ff]alls?\s?[Tt]hrough`,
        },
      ],
      {
        typeAware: true,
      },
    ),
    "text-encoding-identifier-case": replaceRule(
      "unicorn/text-encoding-identifier-case",
      [{ withDash: true }],
    ),
    "unified-signatures": replaceRule("@typescript-eslint/unified-signatures", [
      {
        ignoreDifferentlyNamedParameters: true,
        ignoreOverloadsWithDifferentJSDoc: true,
      },
    ]),
  } satisfies Record<string, RuleModule>;
}
