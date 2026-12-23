import type { ImportLinks } from "#batiment/structure/types";

/**
 * Reads the imports of a project's files in one language, through that language's
 * own tool, each already resolved to the project file it reaches; imports reaching
 * no project file are left out.
 */
export type ImportReader = () => Promise<ImportLinks>;
