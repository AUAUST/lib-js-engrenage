import type { Link } from "#tools/pnpm/types";

/**
 * The raw target of the installed package a link restores: `target` once an
 * install repointed the symlink away from the checkout `link` records, else
 * the one `link` records.
 *
 * @pure
 */
export function readInstalledTarget(
  { target, resolved }: { target: string; resolved: string | undefined },
  link: Link | undefined,
): string {
  return link === undefined || resolved !== link.directory
    ? target
    : link.installed;
}
