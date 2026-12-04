import type { Delegate } from "#tools/eslint/ports/Delegate.ts";
import type { RuleOptions } from "#tools/eslint/types/RuleOptions.ts";
import type { Rules } from "#tools/eslint/types/Rules.ts";

/**
 * Wraps the `upstream` rule as a delegate, named after it without its plugin
 * prefix unless `name` is set.
 *
 * @experimental
 */
export function delegateRule<Id extends keyof Rules & string>(
  upstream: Id,
  options?: RuleOptions<Id>,
  {
    name = upstream.slice(upstream.lastIndexOf("/") + 1),
    ...behavior
  }: Partial<
    Pick<Delegate, "name" | "ignoredMessages" | "ignoreReport" | "fix">
  > = {},
): Delegate {
  return {
    name,
    upstream,
    options: options ?? [],
    ...behavior,
  };
}
