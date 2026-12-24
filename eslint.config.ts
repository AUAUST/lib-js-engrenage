import { boundaryImports, entryImports } from "#tooling/eslint";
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

const boundaries = [
  {
    name: "batiment",
    directories: ["src/batiment"],
    imports: [
      "#foundation/json",
      "#foundation/options",
      "#nexus/extensions",
      "#types",
      "@auaust/extendo/reports",
      "@auaust/toolkit",
      "@standard-schema/spec",
      "minimatch",
      "node:path",
      "node:util",
      "valibot",
    ],
  },
  {
    name: "bin/batiment",
    directories: ["bin/batiment"],
    ignores: ["bin/batiment/executable.ts"],
    imports: ["#batiment", "@auaust/extendo", "@auaust/toolkit"],
  },
  {
    name: "batiment/typescript",
    directories: ["src/batiment/typescript"],
    imports: [
      "#batiment/effects",
      "#batiment/files",
      "#batiment/languages",
      "#batiment/report",
      "#batiment/roles",
      "#batiment/structure",
      "#foundation/options",
      "#types",
      "@auaust/toolkit",
      "eslint",
      "node:path",
      "ts-api-utils",
      "typescript",
      "valibot",
    ],
  },
  {
    name: "metalbrain",
    directories: ["src/metalbrain"],
    imports: [
      "#foundation/blocks",
      "#foundation/config",
      "#foundation/data",
      "#foundation/json",
      "#foundation/markdown",
      "#foundation/modules",
      "#foundation/options",
      "#foundation/references",
      "#foundation/shell",
      "#foundation/thrown",
      "#nexus/extensions",
      "#types",
      "@auaust/extendo/executables",
      "@auaust/extendo/reports",
      "@auaust/toolkit",
      "exsolve",
      "node:crypto",
      "node:fs",
      "node:module",
      "node:path",
      "node:readline",
      "node:util",
      "valibot",
      "yaml",
    ],
  },
  {
    name: "metalbrain/planning",
    directories: ["src/metalbrain/planning"],
    imports: [
      "#foundation/json",
      "#foundation/markdown",
      "#foundation/options",
      "#foundation/references",
      "#foundation/shell",
      "#foundation/thrown",
      "#metalbrain/facts",
      "#metalbrain/files",
      "#metalbrain/instructions",
      "#metalbrain/records",
      "#metalbrain/runtimes",
      "#metalbrain/workspace",
      "#types",
      "@auaust/extendo/executables",
      "@auaust/extendo/reports",
      "@auaust/toolkit",
      "@octokit/core",
      "@octokit/plugin-paginate-rest",
      "@octokit/request-error",
      "node:fs/promises",
      "node:path",
      "valibot",
      "yaml",
    ],
  },
  {
    name: "metalbrain/claude",
    directories: ["src/metalbrain/claude"],
    imports: [
      "#foundation/json",
      "#foundation/options",
      "#foundation/references",
      "#foundation/shell",
      "#foundation/thrown",
      "#metalbrain/files",
      "#metalbrain/hooks",
      "#metalbrain/instructions",
      "#metalbrain/planning",
      "#metalbrain/records",
      "#metalbrain/runtimes",
      "#metalbrain/workspace",
      "#types",
      "@auaust/extendo/executables",
      "@auaust/toolkit",
      "node:fs",
      "node:path",
      "node:readline",
      "node:stream/consumers",
      "node:util",
      "valibot",
    ],
  },
  {
    name: "metalbrain/lint",
    directories: ["src/metalbrain/lint"],
    imports: ["#metalbrain/debt", "eslint"],
  },
  {
    name: "metalbrain/commands",
    directories: ["src/metalbrain/commands"],
    imports: [
      "#foundation/references",
      "#metalbrain/claude",
      "#metalbrain/debt",
      "#metalbrain/facts",
      "#metalbrain/files",
      "#metalbrain/instructions",
      "#metalbrain/planning",
      "#metalbrain/records",
      "#metalbrain/runtimes",
      "#metalbrain/workspace",
      "#types",
    ],
  },
  {
    name: "bin/metalbrain",
    directories: ["bin/metalbrain"],
    ignores: ["bin/metalbrain/executable.ts"],
    imports: [
      "#foundation/blocks",
      "#foundation/data",
      "#foundation/json",
      "#foundation/markdown",
      "#foundation/modules",
      "#foundation/options",
      "#foundation/references",
      "#foundation/shell",
      "#foundation/thrown",
      "#metalbrain",
      "#nexus/extensions",
      "#types",
      "@auaust/extendo",
      "@auaust/toolkit",
      "@clack/prompts",
      "exsolve",
      "node:crypto",
      "node:fs",
      "node:module",
      "node:path",
      "node:readline",
      "node:stream/consumers",
      "node:url",
      "node:util",
      "valibot",
      "yaml",
    ],
  },
  {
    name: "grammaire",
    directories: [
      "src/foundation/blocks",
      "src/foundation/comments",
      "src/foundation/json",
      "src/foundation/markdown",
      "src/foundation/shell",
      "src/foundation/toml",
    ],
    imports: [
      "#foundation/thrown",
      "#types",
      "@auaust/toolkit",
      "confbox/toml",
      "jsonc-parser",
      "mdast-util-from-markdown",
      "mdast-util-frontmatter",
      "mdast-util-gfm-table",
      "micromark-extension-frontmatter",
      "micromark-extension-gfm-table",
      "node:module",
      "node:util",
      "sh-syntax",
      "valibot",
    ],
  },
  {
    name: "foundation/filesystem",
    directories: ["src/foundation/filesystem"],
    imports: [
      "#types",
      "@auaust/toolkit",
      "node:crypto",
      "node:fs",
      "node:path",
      "node:url",
    ],
  },
  {
    name: "nexus",
    directories: [
      "src/nexus",
      "src/foundation/config",
      "src/foundation/options",
    ],
    imports: [
      "#foundation/modules",
      "#foundation/thrown",
      "#types",
      "@auaust/toolkit",
      "@standard-schema/spec",
      "c12",
      "node:crypto",
      "node:fs/promises",
      "node:path",
      "node:url",
      "valibot",
    ],
  },
];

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
      ignores,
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
