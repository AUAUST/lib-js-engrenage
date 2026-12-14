/**
 * How a project runs a package script: `pnpm <name>`, which a pnpm builtin of that
 * name or alias overrides, or `pnpm run <name>`, which always runs the script.
 */
export type ScriptPromise = "pnpm <name>" | "pnpm run <name>";
