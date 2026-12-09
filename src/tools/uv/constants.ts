import { freeze } from "@auaust/toolkit/object";

import { pythonLanguage } from "#project/languages/constants";
import type { ToolchainEntry } from "#project/languages";
import type { File } from "#types";

export const uv = "uv";

/**
 * The Python project's manifest, which its tools read their `[tool.<name>]` table
 * from after their own config file.
 */
export const pyprojectFile = "pyproject.toml" satisfies File;

/**
 * The directory names uv and the Python interpreter it runs leave uncommitted:
 * its virtual environments and CPython's bytecode caches.
 */
export const uncommittedDirectories = freeze({
  environments: ".venv",
  bytecode: "__pycache__",
} as const);

export const uvToolchain = freeze({
  tool: uv,
  language: pythonLanguage,
  command: uv,
  need: "run",
} as const) satisfies ToolchainEntry;
