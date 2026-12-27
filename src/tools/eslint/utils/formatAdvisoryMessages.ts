import { join, map } from "@auaust/toolkit/array";

import type { AdvisoryMessage } from "#tools/eslint/types";
import type { File } from "#types";

export function formatAdvisoryMessages(
  file: File,
  messages: readonly AdvisoryMessage[],
): string | undefined {
  if (messages.length === 0) {
    return;
  }

  return join(
    [
      "Lint reports for the file you edited: fix each `warn` now; apply each `info` that fits.",
      ...map(messages, ({ line, column, message, ruleId, severity }) => {
        return `${file}:${line}:${column} ${severity} ${message} (${ruleId})`;
      }),
    ],
    "\n",
  );
}
