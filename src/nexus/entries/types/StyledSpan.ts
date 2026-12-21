import type { SpanStyle } from "#nexus/entries/types/SpanStyle.ts";

/**
 * A span of reported text marked with what it means.
 */
export interface StyledSpan {
  readonly text: string;
  readonly style: SpanStyle;
}
