import { freeze } from "@auaust/toolkit/object";

import type { File } from "#types";

// @debt global constants carry tool knowledge (each tool's package name and config file names) that their domains should own
/**
 * npm scope of AUAUST's packages.
 */
export const organization = "@auaust";

/**
 * Engrenage's unscoped name, the stem of its config file and its export condition.
 */
export const project = "engrenage" as const;

/**
 * Line a command reports when it finds nothing to fix or report.
 */
export const successMessage = "All good!";

/**
 * npm package checking that a build's types resolve under each module resolution.
 */
export const arethetypeswrongCore = "@arethetypeswrong/core";

/**
 * npm package mapping Baseline editions to browser versions.
 */
export const baselineBrowserMapping = "baseline-browser-mapping";

/**
 * npm package of the changesets changelog generator linking GitHub pull requests.
 */
export const changesetsChangelogGithub = "@changesets/changelog-github";

/**
 * npm package of the changesets CLI.
 */
export const changesetsCli = "@changesets/cli";

/**
 * npm package parsing changesets config files.
 */
export const changesetsConfig = "@changesets/config";

/**
 * npm package of engrenage itself.
 */
export const engrenage = `${organization}/${project}` as const;

/**
 * npm package of the linter.
 */
export const eslint = "eslint";

/**
 * npm package of the duplicate code detector.
 */
export const jscpd = "jscpd";

/**
 * npm package of the Git hooks manager.
 */
export const lefthook = "lefthook";

/**
 * npm package of metalbrain, released apart from engrenage.
 */
export const metalbrain = `${organization}/metalbrain` as const;

/**
 * Version of metalbrain's instruction contract engrenage's own instructions
 * are written in.
 */
export const instructionVersion = "2.1";

/**
 * Version of metalbrain's site contract engrenage's own sites are written in.
 */
export const siteVersion = "1.0";

/**
 * npm package listing Node.js releases and their support dates.
 */
export const nodeReleases = "node-releases";

/**
 * npm package of the formatter.
 */
export const prettier = "prettier";

/**
 * npm package checking a package manifest for publishing mistakes.
 */
export const publint = "publint";

/**
 * npm package of Shopify's CLI.
 */
export const shopifyCli = "@shopify/cli";

/**
 * npm package of the Prettier plugin formatting Liquid templates.
 */
export const shopifyPrettierPluginLiquid = "@shopify/prettier-plugin-liquid";

/**
 * npm package of AUAUST's utility library.
 */
export const toolkit = "@auaust/toolkit";

/**
 * npm package of the library bundler.
 */
export const tsdown = "tsdown";

/**
 * npm package running TypeScript files with Node.js.
 */
export const tsx = "tsx";

/**
 * npm package of the TypeScript compiler.
 */
export const typescript = "typescript";

/**
 * Package of the Node type definitions.
 */
export const typesNode = "@types/node";

/**
 * npm package of the schema validation library.
 */
export const valibot = "valibot";

/**
 * npm package of the application bundler and dev server.
 */
export const vite = "vite";

/**
 * npm package of the test runner.
 */
export const vitest = "vitest";

/**
 * npm package of Vitest's Istanbul coverage provider.
 */
export const vitestCoverageIstanbul = "@vitest/coverage-istanbul";

/**
 * npm package of the Zod schema validation library.
 */
export const zod = "zod";

/**
 * Every npm package engrenage names, by its constant's name.
 */
export const packages = freeze({
  arethetypeswrongCore,
  baselineBrowserMapping,
  changesetsChangelogGithub,
  changesetsCli,
  changesetsConfig,
  engrenage,
  eslint,
  jscpd,
  lefthook,
  nodeReleases,
  prettier,
  publint,
  shopifyCli,
  shopifyPrettierPluginLiquid,
  toolkit,
  tsdown,
  tsx,
  typescript,
  valibot,
  vite,
  vitest,
  vitestCoverageIstanbul,
  zod,
});

/**
 * The project's engrenage config, as `init` creates it.
 */
export const engrenageConfigFile = `.config/${project}.ts` satisfies File;

/**
 * Git's ignore file, at a directory's root.
 */
export const gitignoreFile = ".gitignore" satisfies File;

/**
 * npm package manifest, at a package's root.
 */
export const packageJsonFile = "package.json" satisfies File;

/**
 * pnpm's workspace and settings file, at the workspace root.
 */
export const pnpmWorkspaceFile = "pnpm-workspace.yaml" satisfies File;

/**
 * Prettier's ignore file, at the project root.
 */
export const prettierignoreFile = ".prettierignore" satisfies File;

/**
 * TypeScript project config, at a project's root.
 */
export const tsconfigFile = "tsconfig.json" satisfies File;

/**
 * The project files engrenage reads or writes by fixed name, by role.
 */
export const files = freeze({
  engrenageConfig: engrenageConfigFile,
  gitignore: gitignoreFile,
  packageJson: packageJsonFile,
  pnpmWorkspace: pnpmWorkspaceFile,
  prettierignore: prettierignoreFile,
  tsconfig: tsconfigFile,
} as const);

/**
 * Where to state an option of metalbrain's found in engrenage's config.
 */
export const metalbrainOptionsHint = "state an option of metalbrain's in .config/metalbrain.ts";
