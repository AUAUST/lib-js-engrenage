import { boundaryImports, entryImports } from "#tooling/eslint";
import { boundaries } from "#tooling/eslint/constants";
import { defineEslintConfig } from "#tools/eslint";

const markdownPattern = String.raw`/^\^(---|#+ |#\{\d)|\(\?=#+ |\x60{3}|~{3}|[\x60~]\\?\{3/`;
const regexpCall = `:matches(NewExpression, CallExpression)[callee.name="RegExp"]`;

const tooling = {
  rules: {
    "boundary-imports": boundaryImports,
    "entry-imports": entryImports,
  },
};

const metalbrainSurface = { alias: "#metalbrain", directory: "src/metalbrain" };

const metalbrainProgram = {
  alias: "#bin/metalbrain",
  directory: "bin/metalbrain",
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
    },
  },
  {
    files: ["src/**/*.ts"],
    ignores: ["src/tools/prettier/conventions/layout/canonicalJsdoc.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...[
          `Literal[regex.pattern=${markdownPattern}]`,
          `${regexpCall} > Literal[value=${markdownPattern}]`,
          `${regexpCall} > TemplateLiteral > TemplateElement[value.raw=${markdownPattern}]`,
        ].map((selector) => {
          return {
            selector,
            message: "Use `#foundation/markdown` instead of frontmatter, heading and fence regexes.",
          };
        }),
      ],
    },
  },
  {
    files: [
      ".config/**/*.ts",
      "bin/**/*.ts",
      "scripts/**/*.ts",
      "src/**/*.ts",
      "tooling/**/*.ts",
    ],
    ignores: ["bin/metalbrain/**", "src/metalbrain/**"],
    plugins: {
      tooling,
    },
    rules: {
      "tooling/entry-imports": ["error", metalbrainSurface, metalbrainProgram],
    },
  },
  {
    files: ["bin/metalbrain/executable.ts"],
    plugins: {
      tooling,
    },
    rules: {
      "tooling/entry-imports": ["error", metalbrainSurface],
    },
  },
  boundaries.map(({ name, directories, ignores = [], imports }) => {
    const own = directories.map((directory) => {
      return `#${directory.replace(/^src\//, "")}`;
    });

    return {
      files: directories.map((directory) => `${directory}/**/*.ts`),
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
        ],
      },
    };
  }),
);
