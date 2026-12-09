import { freeze } from "@auaust/toolkit/object";

import { pythonLanguage } from "#project/languages/constants";
import type { TomlTable } from "#foundation/toml";
import type { ToolchainEntry } from "#project/languages";
import type { IntegrationEntry } from "#tools/vscode/ports";
import type { File } from "#types";

export const ty = "ty";

/**
 * The `pyproject.toml` table `ty.toml` shadows.
 */
export const tyPyprojectTable = freeze(["tool", "ty"] as const);

/**
 * ty's config file, which ty reads before `pyproject.toml`.
 */
export const tyConfigFile = "ty.toml" satisfies File;

/**
 * Engrenage's ty defaults: every rule an error.
 */
export const tyDefaults = freeze({
  rules: freeze({
    all: "error",
  } as const),
} as const) satisfies TomlTable;

export const tyToolchain = freeze({
  tool: ty,
  language: pythonLanguage,
  command: `${ty} check`,
  need: "typecheck",
} as const) satisfies ToolchainEntry;

/**
 * VS Code setup for ty: its extension, with Pylance's type checking off.
 */
export const tyIntegration = freeze({
  name: ty,
  settings: freeze({
    "python.analysis.typeCheckingMode": "off",
  }),
  extensions: freeze(["astral-sh.ty"] as const),
} as const) satisfies IntegrationEntry;

export { pythonLanguage } from "#project/languages/constants";
