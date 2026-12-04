import { freeze } from "@auaust/toolkit/object";

import { environmentMetadataFile } from "#batiment/environments/constants.ts";
import {
  domainMetadataFile,
  namespaceMetadataFile,
  workspaceMetadataFile,
} from "#batiment/scopes/constants.ts";
import { engrenage, eslint, prettier, typescript } from "#constants";
import { eslintFlags } from "#tools/eslint/constants.ts";
import type { Integration } from "#tools/vscode/types/Integration.ts";
import type { File } from "#types/File.ts";

/**
 * Workspace file recommending VS Code extensions, which sync fills.
 */
export const extensionsFile = ".vscode/extensions.json" satisfies File;

/**
 * Workspace file of VS Code settings, which sync fills.
 */
export const settingsFile = ".vscode/settings.json" satisfies File;

/**
 * JSON schema VS Code validates each structure metadata file with.
 */
export const metadataSchemas = freeze([
  {
    file: namespaceMetadataFile,
    schema: `${engrenage}/schemas/namespace.schema.json`,
  },
  {
    file: domainMetadataFile,
    schema: `${engrenage}/schemas/domain.schema.json`,
  },
  {
    file: environmentMetadataFile,
    schema: `${engrenage}/schemas/environment.schema.json`,
  },
  {
    file: workspaceMetadataFile,
    schema: `${engrenage}/schemas/workspace.schema.json`,
  },
] as const);

/**
 * VS Code setup for ESLint: fixing problems on save and running with
 * engrenage's flags.
 */
export const eslintIntegration = freeze({
  requires: [eslint],
  settings: {
    "editor.codeActionsOnSave": {
      "source.fixAll.eslint": "explicit",
      "source.organizeImports": "never",
      "source.sortImports": "never",
    },
    "eslint.codeActionsOnSave.mode": "problems",
    "eslint.options": {
      flags: [...eslintFlags],
    },
  },
  extensions: ["dbaeumer.vscode-eslint"],
} as const) satisfies Integration;

/**
 * VS Code setup for Prettier: formatting on save with the project's config only.
 */
export const prettierIntegration = freeze({
  requires: [prettier],
  settings: {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.formatOnSave": true,
    "prettier.requireConfig": true,
  },
  extensions: ["esbenp.prettier-vscode"],
} as const) satisfies Integration;

/**
 * VS Code setup for TypeScript: the project's compiler and non-relative
 * import paths.
 */
export const typescriptIntegration = freeze({
  requires: [typescript],
  settings: freeze({
    "js/ts.preferences.importModuleSpecifier": "non-relative",
    "js/ts.tsdk.path": "node_modules/typescript/lib",
    "typescript.tsdk": undefined,
  }),
  extensions: [],
} as const) satisfies Integration;

/**
 * Integrations sync applies, each when its tool is installed.
 */
export const integrations = freeze([
  eslintIntegration,
  prettierIntegration,
  typescriptIntegration,
] as const) satisfies readonly Integration[];
