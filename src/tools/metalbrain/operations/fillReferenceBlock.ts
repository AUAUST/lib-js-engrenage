import { awaitAll } from "@auaust/toolkit/async";
import { cache } from "@auaust/toolkit/function";

import { loadProjectSource } from "#tools/metalbrain/adapters/loadProjectSource.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { DirectiveFill, LoadedConfig } from "#project/config";

async function buildFiller(config: LoadedConfig) {
  const { root } = config.context;

  const [{ loadInstructionInputs }, { createReferenceFiller }] = await awaitAll(
    [loadMetalbrain(root, "commands"), loadMetalbrain(root, "runtimes")],
  );

  return createReferenceFiller(
    await loadInstructionInputs(await loadProjectSource(config)),
  );
}

const loadFiller = cache(buildFiller);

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
  const fill = await loadFiller(config);

  const filled = await fill(args, file);

  if ("body" in filled) {
    return filled.body;
  }

  config.context.reporter.warn(
    `${filled.unresolved}: its block is left untouched`,
  );
};
