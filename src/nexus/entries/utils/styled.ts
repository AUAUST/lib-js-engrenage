import type { SpanStyle, StyledSpan } from "#nexus/entries/types";

/**
 * A span of `text` marked with the meaning `style` names.
 *
 * @pure
 */
export function styled(style: SpanStyle, text: string): StyledSpan {
  return { text, style };
}
