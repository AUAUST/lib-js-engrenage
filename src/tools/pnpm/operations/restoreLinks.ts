import { map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, record } from "@auaust/toolkit/object";

import { inspectLink } from "#tools/pnpm/operations/inspectLink.ts";
import { pointPackageExecutables } from "#tools/pnpm/operations/pointPackageExecutables.ts";
import { pointSymlink } from "#tools/pnpm/operations/pointSymlink.ts";
import { readLinks } from "#tools/pnpm/operations/readLinks.ts";
import { readPackageManifest } from "#tools/pnpm/operations/readPackageManifest.ts";
import { writeLinks } from "#tools/pnpm/operations/writeLinks.ts";
import { readInstalledTarget } from "#tools/pnpm/utils/readInstalledTarget.ts";
import type { Link, LinkInspection } from "#tools/pnpm/types";
import type { Directory } from "#types";

function readRestoredTarget(
  link: Link,
  { target, resolved }: LinkInspection,
): string {
  return target === undefined
    ? link.installed
    : readInstalledTarget({ target, resolved }, link);
}

/**
 * Records, for every link, the package an install put at its symlink, then
 * repoints every recorded package whose checkout exists, and its executables, at
 * that checkout, as after an install, adding the executables it gained since.
 *
 * @returns The short names of the restored links and of those whose
 * checkout is missing.
 */
// @debt concurrent runs, such as two commands started right after an install, stage each symlink at the same path and can fail on each other's
export async function restoreLinks(
  root: Directory,
): Promise<{ restored: string[]; missing: string[] }> {
  const links = await readLinks(root);

  const inspected = await awaitAll(
    map(entries(links), async ([short, link]) => {
      return [short, link, await inspectLink(root, link)] as const;
    }),
  );

  const refreshed = map(inspected, ([short, link, inspection]) => {
    return [
      short,
      { ...link, installed: readRestoredTarget(link, inspection) },
    ] as const;
  });

  if (
    some(refreshed, ([short, { installed }]) => {
      return installed !== links[short]?.installed;
    })
  ) {
    await writeLinks(root, record(refreshed));
  }

  const restored: string[] = [];
  const missing: string[] = [];

  for (const [short, link, { path, present, holds }] of inspected) {
    if (!present) {
      missing.push(short);

      continue;
    }

    if (holds) {
      continue;
    }

    await pointSymlink(path, link.directory, "dir");

    await pointPackageExecutables(
      root,
      await readPackageManifest(link.directory),
    );

    restored.push(short);
  }

  return { restored, missing };
}
