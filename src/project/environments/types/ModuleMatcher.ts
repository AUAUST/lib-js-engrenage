import type { File } from "#types";

/**
 * Whether `file` is a module of a language: one of its files, declarations
 * excluded.
 */
export type ModuleMatcher = (file: File) => boolean;
