import { readShellText, type ShellWord } from "#foundation/shell/index.ts";
import { readAttachedValue } from "#tools/github/issues/contract/utils/readAttachedValue.ts";

function readAttachedWord(
  word: ShellWord,
  names: readonly string[],
): ShellWord | undefined {
  const text = readShellText(word);

  for (const name of names) {
    const value = readAttachedValue(text, name);

    if (value !== undefined) {
      return word.kind === "literal"
        ? { kind: "literal", text: value }
        : { kind: "expansion", source: value };
    }
  }
}

/**
 * The value of the first option `names` lists, given apart or attached, skipping
 * the values of `valueFlags` so none reads as an option.
 */
export function readShellFlag(
  words: readonly ShellWord[],
  names: readonly string[],
  valueFlags: ReadonlySet<string>,
): ShellWord | undefined {
  let value = false;

  for (const [index, word] of words.entries()) {
    if (value) {
      value = false;

      continue;
    }

    const text = readShellText(word);

    if (names.includes(text)) {
      return words[index + 1];
    }

    const attached = readAttachedWord(word, names);

    if (attached !== undefined) {
      return attached;
    }

    value = valueFlags.has(text);
  }
}
