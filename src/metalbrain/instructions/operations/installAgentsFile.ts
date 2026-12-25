import { readFile } from "node:fs/promises";
import { basename } from "node:path";

import { agentsFile, endMarker } from "#metalbrain/instructions/constants";
import { getRegisteredTemplates } from "#metalbrain/instructions/operations/getRegisteredTemplates.ts";
import { listTextFiles } from "#metalbrain/instructions/operations/listTextFiles.ts";
import { formatReferenceMarker } from "#metalbrain/instructions/utils/formatReferenceMarker.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { InstructionRegistry } from "#metalbrain/instructions/types";

/**
 * Writes the root instruction file from metalbrain's template, referencing
 * each default section.
 *
 * @throws {Error} Metalbrain's package exports no such template.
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

  const { name, root } = fragments.metalbrain;

  const shipped = await listTextFiles(root, "templates");

  const template = shipped.find(({ file }) => basename(file) === agentsFile);

  if (template === undefined) {
    throw new Error(`${name} exports no template of ${agentsFile}`);
  }

  const text = await readFile(template.file, "utf-8");

  const body = text.trimEnd();

  await filesystem.write(
    agentsFile,
    references === ""
      ? `${body}\n`
      : `${body}\n\n${references}\n${endMarker}\n`,
  );
}
