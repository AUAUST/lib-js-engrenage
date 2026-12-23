import { boundaryImports } from "#tooling/eslint";
import { defineEslintConfig } from "#tools/eslint";

const markdownPattern = String.raw`/^\^(---|#+ |#\{\d)|\(\?=#+ |\x60{3}|~{3}|[\x60~]\\?\{3/`;
const regexpCall = `:matches(NewExpression, CallExpression)[callee.name="RegExp"]`;

const tooling = {
  rules: { "boundary-imports": boundaryImports },
};

const boundaries = [
  {
    name: "batiment",
    domains: ["batiment"],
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
    name: "batiment/typescript",
    domains: ["batiment/typescript"],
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
    domains: ["metalbrain"],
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
      "node:url",
      "node:util",
      "valibot",
      "yaml",
    ],
  },
  {
    name: "metalbrain/planning",
    domains: ["metalbrain/planning"],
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
    name: "grammaire",
    domains: [
      "foundation/blocks",
      "foundation/comments",
      "foundation/json",
      "foundation/markdown",
      "foundation/shell",
      "foundation/toml",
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
    domains: ["foundation/filesystem"],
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
    domains: ["nexus", "foundation/config", "foundation/options"],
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
    stylistic: {
      functionLines: false, // @debt refactor required to cleanup
      cognitiveComplexity: false, // @debt refactor required to cleanup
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
  boundaries.map(({ name, domains, imports }) => {
    return {
      files: domains.map((domain) => `src/${domain}/**/*.ts`),
      plugins: {
        tooling,
      },
      rules: {
        "tooling/boundary-imports": [
          "error",
          {
            boundary: name,
            imports: [...domains.map((domain) => `#${domain}`), ...imports],
          },
        ],
      },
    };
  }),
);
