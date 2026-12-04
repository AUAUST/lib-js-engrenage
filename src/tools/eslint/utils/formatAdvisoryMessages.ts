import type { AdvisoryMessage } from "#tools/eslint/types/AdvisoryMessage.ts";
import type { File } from "#types/File.ts";

export function formatAdvisoryMessages(
  file: File,
  messages: readonly AdvisoryMessage[],
): string | undefined {
  if (messages.length === 0) {
    return;
  }

  return [
    "Lint reports for the file you edited: fix each `warn` now; apply each `info` that fits.",
    ...messages.map(({ line, column, message, ruleId, severity }) => {
      return `${file}:${line}:${column} ${severity} ${message} (${ruleId})`;
    }),
  ].join("\n");
}
