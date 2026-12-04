import { isString } from "@auaust/toolkit";

import { styled } from "#nexus/reports/utils/styled.ts";
import type { ReportSpan, ReportText } from "#nexus/reports/types";

/**
 * The spans of `text`, each backtick span of its plain spans turned into a
 * `command` span without its backticks.
 *
 * @pure
 */
export function splitCodeSpans(text: ReportText): ReportSpan[] {
  return (isString(text) ? [text] : text).flatMap((span) => {
    if (!isString(span)) {
      return [span];
    }

    return span.split(/`([^`]+)`/u).flatMap((part, index): ReportSpan[] => {
      if (index % 2 === 1) {
        return [styled("command", part)];
      }

      return part === "" ? [] : [part];
    });
  });
}
