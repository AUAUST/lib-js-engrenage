import type { Linter } from "eslint";

import { map } from "@auaust/toolkit/array";
import { raw } from "@auaust/toolkit/string";

import { boundaryImports } from "#tooling/eslint";
import { boundaries } from "#tooling/eslint/constants";
import { defineEslintConfig } from "#tools/eslint";

const markdownPattern = raw`/^\^(---|#+ |#\{\d)|\(\?=#+ |\x60{3}|~{3}|[\x60~]\\?\{3/`;
const regexpCall = `:matches(NewExpression, CallExpression)[callee.name="RegExp"]`;

const tooling = {
  rules: {
    "boundary-imports": boundaryImports,
  },
};

export default defineEslintConfig.at(import.meta.url)(
  {
    roleRules: {
      "config/definers": {
        "definer-entries": async () => {
          const { definerEntries } = await import("#tooling/eslint");

          return definerEntries;
        },
      },
      "config/sections": {
        "section-declarations": async () => {
          const { sectionDeclarations } = await import("#tooling/eslint");

          return sectionDeclarations;
        },
      },
    },
  },
  {
    rules: {
      "engrenage/cognitive-complexity": "off", // @debt refactor required to cleanup
      "engrenage/max-lines-per-function": "off", // @debt refactor required to cleanup
      "engrenage/max-private-members": "off", // @debt refactor required to cleanup
      "toolkit/no-native-structured-clone": "off", // @debt toolkit's `clone` is shallow, so it replaces no deep copy
    },
  },
  {
    // @debt `extension-imports` forbids the import toolkit's rules ask for, in every project running both
    files: ["src/**/extension.ts"],
    rules: {
      "toolkit/no-native-array-methods": "off",
      "toolkit/no-native-promise": "off",
    },
  },
  {
    files: ["src/**/*.ts"],
    ignores: ["src/tools/prettier/conventions/layout/canonicalJsdoc.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...map(
          [
            `Literal[regex.pattern=${markdownPattern}]`,
            `${regexpCall} > Literal[value=${markdownPattern}]`,
            `${regexpCall} > TemplateLiteral > TemplateElement[value.raw=${markdownPattern}]`,
          ],
          (selector) => {
            return {
              selector,
              message: "Use `#foundation/markdown` instead of frontmatter, heading and fence regexes.",
            };
          },
        ),
      ],
    },
  },
  map(boundaries, ({ name, directories, ignores = [], imports }) => {
    const own = map(directories, (directory) => {
      return `#${directory.replace(/^src\//, "")}`;
    });

    return {
      files: map(directories, (directory) => `${directory}/**/*.ts`),
      ignores: [...ignores],
      plugins: {
        tooling,
      },
      rules: {
        "tooling/boundary-imports": [
          "error",
          {
            boundary: name,
            imports: [...own, ...imports],
          },
        ] satisfies Linter.RuleEntry,
      },
    };
  }),
);
