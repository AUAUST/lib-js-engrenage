import { parseGhReference, type IssueReference } from "#foundation/references";
import { readShellLiteral, type ShellWord } from "#foundation/shell";

// @debt `gh issue edit` takes several issues, of which only the first is read, so the others' body is checked against its type
/**
 * The issue the first argument of a `gh issue` call names.
 */
export function readIssueArgument(
  words: readonly ShellWord[],
  valueFlags: ReadonlySet<string>,
): IssueReference | undefined {
  for (const [index, word] of words.entries()) {
    const text = readShellLiteral(word);
    const previous = readShellLiteral(words[index - 1]);

    if (
      text === undefined ||
      text.startsWith("-") ||
      (previous !== undefined && valueFlags.has(previous))
    ) {
      continue;
    }

    return parseGhReference(text);
  }
}
