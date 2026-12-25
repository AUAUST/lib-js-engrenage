import type { CommandDeclaration } from "@auaust/extendo";

import { runDefinition } from "#tests/helpers/runDefinition.ts";

/**
 * The first data a run of `declaration` reports.
 */
export async function readDefinitionData(
  declaration: CommandDeclaration,
  ...args: string[]
) {
  const { entries } = await runDefinition(declaration, ...args);

  return entries.find((entry) => entry.kind === "data")?.value;
}
