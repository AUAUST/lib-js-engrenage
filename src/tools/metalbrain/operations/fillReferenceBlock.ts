import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { loadProjectFunctions } from "#tools/metalbrain/package";
import type { DirectiveFill } from "#project/config";

/**
 * Fills a `<!-- @reference <reference> -->` block with the rendered body of the
 * instruction fragment the reference resolves to. An unresolvable reference
 * leaves its block untouched, with a warning.
 *
 * @throws {Error} The marker names no single reference.
 */
export const fillReferenceBlock: DirectiveFill = async ({
  args,
  file,
  config,
}) => {
  const { reporter } = config.context;

  const {
    fillReference,
  } = await loadProjectFunctions(config, ["fillReference"]);

  const filled = await fillReference(await loadHostedProject(config), {
    args,
    file,
  });

  if ("body" in filled) {
    return filled.body;
  }

  reporter.warn(`${filled.unresolved}: its block is left untouched`);
};
