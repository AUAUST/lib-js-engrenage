import { commandSource, type CommandSource } from "@auaust/extendo";
import { directorySource } from "@auaust/extendo/discovery";
import { helpNotes } from "@auaust/extendo/help";

import { loadRunConfig } from "#tools/extendo/operations/loadRunConfig.ts";
import { resolveScriptsLayout } from "#tools/extendo/operations/resolveScriptsLayout.ts";

async function loadScripts(): Promise<readonly CommandSource[]> {
  const layout = await resolveScriptsLayout(
    await loadRunConfig({ validated: false }),
  );

  if (layout === undefined) {
    return [];
  }

  return [
    directorySource({
      ...layout,
      shadowable: true,
      annotations: [helpNotes({ plumbing: true })],
    }),
  ];
}

/**
 * Declares the source of the project's scripts: a command per program of the
 * scripts layout, loading the config once read; shadowable, so a command engrenage
 * provides keeps its name; plumbing, which help lists on `--plumbing`. None
 * without a `program` role.
 *
 * @confined
 */
export function scriptsSource(): CommandSource {
  return commandSource({ label: "scripts", commands: loadScripts });
}
