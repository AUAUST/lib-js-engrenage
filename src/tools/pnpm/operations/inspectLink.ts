import { every, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { pathExists } from "#foundation/filesystem";
import { readPackageManifest } from "#tools/pnpm/operations/readPackageManifest.ts";
import { readPackageSymlink } from "#tools/pnpm/operations/readPackageSymlink.ts";
import { readSymlinkTarget } from "#tools/pnpm/operations/readSymlinkTarget.ts";
import { listExecutableLinks } from "#tools/pnpm/utils/listExecutableLinks.ts";
import type { Link, LinkInspection } from "#tools/pnpm/types";
import type { Directory } from "#types";

async function readExecutablesHold(root: Directory, directory: Directory) {
  const links = listExecutableLinks(root, await readPackageManifest(directory));

  const held = await awaitAll(
    map(links, async ({ path, target }) => {
      return (await readSymlinkTarget(path)) === target;
    }),
  );

  return every(held, Boolean);
}

/**
 * Whether the checkout `link` records still exists and its package's symlink and
 * executables in `root` still point at it.
 */
export async function inspectLink(
  root: Directory,
  link: Link,
): Promise<LinkInspection> {
  const [{ path, target, resolved }, present] = await awaitAll([
    readPackageSymlink(root, link.package),
    pathExists(link.directory),
  ]);

  const executablesHold = (
    present && (await readExecutablesHold(root, link.directory))
  );

  return {
    path,
    target,
    resolved,
    present,
    executablesHold,
    holds: present && resolved === link.directory && executablesHold,
  };
}
