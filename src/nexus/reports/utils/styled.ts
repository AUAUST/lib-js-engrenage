import type { SpanStyle } from "#nexus/reports/types/SpanStyle.ts";
import type { StyledSpan } from "#nexus/reports/types/StyledSpan.ts";

/**
 * A span of `text` marked with the meaning `style` names.
 *
 * @pure
 */
export function styled(style: SpanStyle, text: string): StyledSpan {
  return { text, style };
}
