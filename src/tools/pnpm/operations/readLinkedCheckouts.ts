import { filter, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, fromEntries } from "@auaust/toolkit/object";
import type { LinkedCheckout } from "@auaust/metalbrain/planning";

import { pathExists } from "#foundation/filesystem";
import { unlinkCommand } from "#tools/pnpm/constants";
import { readLinks } from "#tools/pnpm/operations/readLinks.ts";
import type { Directory } from "#types";

/**
 * The checkouts `root` links, by registered short name, for the issue checks
 * reading their commits.
 *
 * @throws {Error} When a recorded checkout no longer exists.
 */
export async function readLinkedCheckouts(
  root: Directory,
): Promise<Record<string, LinkedCheckout>> {
  const linked = entries(await readLinks(root));

  const presence = await awaitAll(
    map(linked, ([, { directory }]) => pathExists(directory)),
  );

  const missing = filter(linked, (_, index) => !presence[index]);

  if (missing.length > 0) {
    throw new Error(
      join(
        map(missing, ([short, { directory }]) => {
          return `The checkout ${directory} linked to ${short} is missing: run \`${unlinkCommand} ${short}\``;
        }),
        "\n",
      ),
    );
  }

  return fromEntries(
    map(linked, ([short, { directory }]) => {
      return [short, { directory }];
    }),
  );
}
