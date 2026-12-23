import type { File, Files } from "#types";

/**
 * The project files each file imports at runtime, all from the project root.
 */
export type ImportLinks = ReadonlyMap<File, Files>;
