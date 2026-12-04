import { defineRestriction } from "#tools/eslint/utils/defineRestriction.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";

/**
 * Creates a convention reporting every node `selector` matches, with a message
 * asking to use `replacement` instead of `target`.
 *
 * @experimental
 */
export function defineReplacement({
  target,
  replacement,
  ...forward
}: {
  /**
   * ESLint selector of the nodes to report.
   */
  selector: string;
  /**
   * How the message names what to replace.
   */
  target: string;
  /**
   * How the message names what to use instead.
   */
  replacement: string;
} & Partial<
  Pick<Convention, "files" | "ignores" | "enabled" | "traits" | "requires">
>): Convention {
  return defineRestriction({
    ...forward,
    message: `Use ${replacement} instead of ${target}.`,
  });
}
