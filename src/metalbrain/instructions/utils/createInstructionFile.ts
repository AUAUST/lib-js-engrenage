import { stringify } from "yaml";

import { endMarker } from "#metalbrain/instructions/constants.ts";
import { formatReferenceMarker } from "#metalbrain/instructions/utils/formatReferenceMarker.ts";

/**
 * The content of an installed instruction file: one reference block holding
 * its rendered body.
 */
export function createInstructionFile({
  frontmatter,
  reference,
  body,
}: {
  /**
   * Written as YAML above the block, which then has no frontmatter.
   */
  frontmatter?: Record<string, unknown> | undefined;
  /**
   * Reference the block's marker names.
   */
  reference: string;
  /**
   * Block content, trimmed.
   */
  body: string;
}): string {
  const header = frontmatter === undefined
    ? ""
    : `---\n${stringify(frontmatter)}---\n\n`;

  return `${header}${formatReferenceMarker(reference)}\n\n${body.trim()}\n\n${endMarker}\n`;
}
