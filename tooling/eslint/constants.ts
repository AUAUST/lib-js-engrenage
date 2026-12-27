import { freeze } from "@auaust/toolkit/object";

/**
 * The code kept apart from the rest of the repository, with the imports each
 * part admits beside its own.
 */
export const boundaries: readonly {
  readonly name: string;
  readonly directories: readonly string[];
  readonly ignores?: readonly string[];
  readonly imports: readonly string[];
}[] = freeze([
  {
    name: "batiment",
    directories: ["src/batiment"],
    imports: [
      "#foundation/json",
      "#foundation/options",
      "#types",
      "@auaust/extendo/reports",
      "@auaust/nexus/extensions",
      "@auaust/nexus/options",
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
      "@auaust/nexus/options",
      "@auaust/toolkit",
      "eslint",
      "node:path",
      "ts-api-utils",
      "typescript",
      "valibot",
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
    directories: ["src/foundation/options"],
    imports: [
      "#foundation/modules",
      "#foundation/thrown",
      "#types",
      "@auaust/nexus/options",
      "@auaust/toolkit",
      "@standard-schema/spec",
      "node:crypto",
      "node:fs/promises",
      "node:path",
      "node:url",
      "valibot",
    ],
  },
]);
