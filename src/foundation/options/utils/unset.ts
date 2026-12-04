import type { Default } from "#foundation/options/ports/Default.ts";

/**
 * A default resolving to `undefined`, which `explain` describes in the
 * option's schema.
 */
export function unset(explain: string): Default<undefined, unknown> {
  return {
    explain,
    compute() {},
  };
}
