/**
 * The non-blank lines of a planning log's text, each one entry.
 */
export function listLogLines(text: string): readonly string[] {
  return text.split("\n").filter((line) => line.trim() !== "");
}
