import { freeze } from "@auaust/toolkit/object";

import { pythonLanguage } from "#project/languages/constants";
import type { TomlTable } from "#foundation/toml";
import type { ToolchainEntry } from "#project/languages";
import type { PerFileIgnoreEntry } from "#tools/ruff/ports";
import type { File, Globs } from "#types";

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

/**
 * The test module globs pytest collects when its `python_files` option is unset.
 */
export const pytestDefaultTestFiles = freeze([
  "test_*.py",
  "*_test.py",
] as const) satisfies Globs;

/**
 * The file pytest loads fixtures and hooks from in each directory it collects.
 */
export const conftestFile = "conftest.py" satisfies File;

/**
 * The Ruff rules pytest's idioms break in test modules and `conftest.py`: bare
 * `assert` (`S101`), literal expected values (`PLR2004`) and test directories
 * without `__init__.py` (`INP001`).
 */
export const pytestRuffRules = freeze([
  "INP001",
  "PLR2004",
  "S101",
] as const) satisfies PerFileIgnoreEntry["rules"];

export const pytestToolchain = freeze({
  tool: pytest,
  language: pythonLanguage,
  command: pytest,
  need: "test",
} as const) satisfies ToolchainEntry;

export { pythonLanguage } from "#project/languages/constants";
