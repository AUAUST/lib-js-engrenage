import { join, map } from "@auaust/toolkit/array";

import type { BlockSyntax } from "#foundation/blocks/types";

/**
 * The marker line of a directive with its arguments in a block syntax.
 */
export function formatBlockMarker(
  { open, close }: BlockSyntax,
  directive: string,
  args: readonly string[] = [],
): string {
  return `${open}@${directive}${join(
    map(args, (arg) => {
      return ` ${arg}`;
    }),
    "",
  )}${close}`;
}
