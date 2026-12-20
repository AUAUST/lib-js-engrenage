import { describeThrown } from "#foundation/thrown";
import type { File } from "#types";

/**
 * One warning for the stats files a read skipped as unreadable, naming the first
 * one and why, `undefined` when it skipped none.
 */
export function formatSkippedFiles(
  kind: string,
  skipped: readonly { readonly path: File; readonly error: unknown }[],
): string | undefined {
  const [first] = skipped;

  if (first === undefined) {
    return;
  }

  const reason = describeThrown(first.error)
    .split("\n")
    .map((line) => {
      return line.trim();
    });

  return `Skipped ${skipped.length} unreadable ${kind} ${skipped.length === 1 ? "file" : "files"}; the first: ${reason.join(" ")}`;
}
