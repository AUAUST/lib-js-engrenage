import type { File } from "#types";

/**
 * Whether `file` is a module of a language: one of its files, declarations
 * and test files excluded.
 */
export type ModuleMatcher = (file: File) => boolean;
