import { createReporter } from "@auaust/extendo/reports";
import { detectPrinter } from "@auaust/extendo/scenarios";
import { filter, includes, join } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

// @debt reading the record through the pnpm surface loads its modules, and GitHub's and Git's, on every run of a project recording links
import { readLinks, restoreLinks, type Link } from "#tools/pnpm";
import { unlinkCommand } from "#tools/pnpm/constants";
import type { Directory } from "#types";

async function warnRestored(
  restored: readonly string[],
  missing: readonly string[],
) {
  if (restored.length === 0 && missing.length === 0) {
    return;
  }

  const reporter = createReporter(await detectPrinter());

  if (restored.length > 0) {
    reporter.warn(
      `Restored the linked checkouts an install replaced: ${join(restored, ", ")}.`,
    );
  }

  for (const short of missing) {
    reporter.warn(
      `The checkout linked to ${short} is missing, so the installed package runs: run \`${unlinkCommand} ${short}\``,
    );
  }
}

/**
 * Restores the links `consumer` records, warning of each it restored and of each
 * whose checkout is missing.
 *
 * @returns The links whose checkout exists, by short name.
 */
export async function restorePresentLinks(
  consumer: Directory,
): Promise<(readonly [string, Link])[]> {
  const { restored, missing } = await restoreLinks(consumer);

  await warnRestored(restored, missing);

  return filter(entries(await readLinks(consumer)), ([short]) => {
    return !includes(missing, short);
  });
}
