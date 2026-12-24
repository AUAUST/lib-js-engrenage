/**
 * States the repositories agents may write to on GitHub, as the list item
 * the `git` rule holds, those of `owners` or, when empty, of the current
 * repository's owner.
 */
export function fillOwners(owners: readonly string[]): string {
  const named = owners.length === 0
    ? "the current repository's owner"
    : new Intl.ListFormat("en", { type: "disjunction" }).format(owners);

  return `- Write to GitHub only in repositories ${named} owns, reaching issues only through the \`pnpm metalbrain planning issue\` commands.`;
}
