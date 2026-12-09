/**
 * What a toolchain entry's command serves: running the project, formatting,
 * linting, type checking or testing.
 *
 * @experimental
 */
export type ToolchainNeed = "run" | "format" | "lint" | "typecheck" | "test";
