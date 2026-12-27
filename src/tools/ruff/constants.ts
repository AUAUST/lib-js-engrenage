import { array, custom, object, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { isFunction } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import { pythonLanguage } from "#project/languages/constants";
import type { TomlTable } from "#foundation/toml";
import type { ToolchainEntry } from "#project/languages";
import type { PerFileIgnoreEntry } from "#tools/ruff/ports";
import type { IntegrationEntry } from "#tools/vscode/ports";
import type { File } from "#types";

export const ruff = "ruff";

/**
 * The `pyproject.toml` table `ruff.toml` shadows.
 */
export const ruffPyprojectTable = freeze(["tool", "ruff"] as const);

/**
 * Ruff's config file, which Ruff reads before `pyproject.toml`.
 */
export const ruffConfigFile = "ruff.toml" satisfies File;

/**
 * The directory Ruff caches its results in, beside the config it reads.
 */
export const ruffCacheDirectory = ".ruff_cache";

/**
 * Engrenage's Ruff defaults: every lint rule but those conflicting with Ruff's
 * formatter, one of each incompatible pair and the copyright notice (`CPY001`)
 * AUAUST projects do not carry, with Ruff's formatting defaults.
 */
export const ruffDefaults = freeze({
  lint: freeze({
    select: freeze(["ALL"] as const),
    ignore: freeze(["COM812", "CPY001", "D203", "D213"] as const),
  }),
} as const) satisfies TomlTable;

export const ruffToolchains = freeze([
  freeze({
    tool: ruff,
    language: pythonLanguage,
    command: `${ruff} format`,
    need: "format",
  } as const),
  freeze({
    tool: ruff,
    language: pythonLanguage,
    command: `${ruff} check`,
    need: "lint",
  } as const),
] as const) satisfies readonly ToolchainEntry[];

/**
 * VS Code setup for Ruff: formatting Python files on save with Ruff's extension.
 */
export const ruffIntegration = freeze({
  name: ruff,
  settings: freeze({
    "[python]": freeze({
      "editor.defaultFormatter": "charliermarsh.ruff",
      "editor.formatOnSave": true,
    }),
  }),
  extensions: freeze(["charliermarsh.ruff"] as const),
} as const) satisfies IntegrationEntry;

/**
 * Shape of each entry contributed to the `ruff.ignores` slot: a named loader of
 * the files its rules are ignored on.
 */
export const perFileIgnoreEntry: StandardSchemaV1<
  unknown,
  PerFileIgnoreEntry
> = object({
  name: string(),
  rules: array(string()),
  load: custom<PerFileIgnoreEntry["load"]>(
    isFunction,
    "Expected a load function",
  ),
});

export { pythonLanguage } from "#project/languages/constants";
