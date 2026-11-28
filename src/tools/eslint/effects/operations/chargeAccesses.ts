import type { HintedUnit } from "#tools/eslint/effects/types/HintedUnit";
import type { PendingCharge } from "#tools/eslint/effects/types/PendingCharge";
import type { SyntaxNode } from "#tools/eslint/effects/types/SyntaxNode";
import type { accessOf } from "#tools/eslint/effects/utils/accessOf";

/**
 * Passes to `append`, by the function or class running it, what each of `accesses`
 * charges: an invocation or a read of the static members it names, at the ranks
 * `rank` gives them, nothing when it gives none; an access `rank` hints as a
 * `pass` charges what invoking it costs.
 */
export function chargeAccesses(
  accesses: Iterable<NonNullable<ReturnType<typeof accessOf>>>,
  append: (runner: SyntaxNode | undefined, pending: PendingCharge) => void,
  rank: (
    members: readonly string[],
    invoked: boolean,
    site: SyntaxNode,
  ) => readonly HintedUnit[],
) {
  for (const access of accesses) {
    for (const ranked of rank(access.members, access.invoked, access.site)) {
      append(access.runner, {
        node: access.site,
        operation: access.invoked || ranked.hint === "pass" ? "invoke" : "read",
        sideEffect: false,
        ...ranked,
      });
    }
  }
}
