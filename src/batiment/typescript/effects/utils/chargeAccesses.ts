import type {
  HintedUnit,
  PendingCharge,
  SyntaxAccess,
  SyntaxNode,
} from "#batiment/typescript/effects/types";

/**
 * Passes to `append`, per running function or class, what each access charges:
 * invoking or reading its static members at the ranks `rank` gives; a `pass`
 * hint charges invoking it.
 */
export function chargeAccesses(
  accesses: Iterable<SyntaxAccess>,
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
