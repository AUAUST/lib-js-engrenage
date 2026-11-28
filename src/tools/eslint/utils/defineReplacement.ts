import { defineRestriction } from "#tools/eslint/utils/defineRestriction";
import type { Convention } from "#tools/eslint/ports/Convention";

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
   * How the message names what to replace.
   */
  target: string;
  /**
   * How the message names what to use instead.
   */
  replacement: string;
} & Omit<Parameters<typeof defineRestriction>[0], "message">): Convention {
  return defineRestriction({
    ...forward,
    message: `Use ${replacement} instead of ${target}.`,
  });
}
