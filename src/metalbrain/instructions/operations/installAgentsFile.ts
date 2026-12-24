import { readFile } from "node:fs/promises";

import { resolveDataFile } from "#foundation/data";
import {
  agentsFile,
  endMarker,
  metalbrain,
} from "#metalbrain/instructions/constants";
import { getRegisteredTemplates } from "#metalbrain/instructions/operations/getRegisteredTemplates.ts";
import { formatReferenceMarker } from "#metalbrain/instructions/utils/formatReferenceMarker.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { InstructionRegistry } from "#metalbrain/instructions/types";

/**
 * Writes the root instruction file from metalbrain's template, referencing
 * each default section.
 */
export async function installAgentsFile({
  filesystem,
  fragments,
  instructions,
}: {
  filesystem: Filesystem;
  fragments: FragmentSources;
  instructions: InstructionRegistry;
}): Promise<void> {
  const templates = await getRegisteredTemplates("section", { instructions });

  const references = templates
    .filter((section) => section.default)
    .map(({ reference }) => {
      return formatReferenceMarker(reference);
    })
    .join("\n");

  const text = await readFile(
    resolveDataFile(
      `${fragments.metalbrain.name}/${metalbrain}/templates/${agentsFile}`,
    ),
    "utf-8",
  );

  const body = text.trimEnd();

  await filesystem.write(
    agentsFile,
    references === ""
      ? `${body}\n`
      : `${body}\n\n${references}\n${endMarker}\n`,
  );
}
