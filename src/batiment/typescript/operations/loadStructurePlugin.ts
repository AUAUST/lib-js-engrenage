import type { LintHost, StructurePlugin } from "#batiment/typescript/lint";

/**
 * Loads what creates the lint plugin, whose rules and compiler no other use
 * of the extension needs.
 */
export async function loadStructurePlugin(): Promise<
  (host: LintHost) => StructurePlugin
> {
  const { createStructurePlugin } = await import("#batiment/typescript/lint");

  return createStructurePlugin;
}
