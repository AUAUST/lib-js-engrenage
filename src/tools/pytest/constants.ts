import { freeze } from "@auaust/toolkit/object";

import { pythonLanguage } from "#project/languages/constants";
import type { TomlTable } from "#foundation/toml";
import type { ToolchainEntry } from "#project/languages";
import type { File } from "#types";

export const pytest = "pytest";

/**
 * pytest's own config file, which pytest 9 reads, from its `[pytest]` table,
 * before `pyproject.toml`.
 */
export const pytestConfigFile = "pytest.toml" satisfies File;

/**
 * The directory pytest caches its runs in, within its root directory: the one
 * holding its config file.
 */
export const pytestCacheDirectory = ".pytest_cache";

/**
 * The exit statuses of a passing pytest run: every test passed, or it
 * collected none.
 */
export const pytestPassingStatuses = freeze([0, 5] as const);

/**
 * Engrenage's defaults for pytest's `[pytest]` table: every strictness option on.
 */
export const pytestDefaults = freeze({
  strict: true,
} as const) satisfies TomlTable;

export const pytestToolchain = freeze({
  tool: pytest,
  language: pythonLanguage,
  command: pytest,
  need: "test",
} as const) satisfies ToolchainEntry;

export { pythonLanguage } from "#project/languages/constants";
