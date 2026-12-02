import { readShellLiteral, type ShellWord } from "#foundation/shell/index";

export function readShellFlag(
  words: readonly ShellWord[],
  names: readonly string[],
): ShellWord | undefined {
  for (const [index, word] of words.entries()) {
    const text = readShellLiteral(word);

    if (text === undefined) {
      continue;
    }

    if (names.includes(text)) {
      return words[index + 1];
    }

    const name = names.find((candidate) => {
      return candidate.startsWith("--") && text.startsWith(`${candidate}=`);
    });

    if (name !== undefined) {
      return { kind: "literal", text: text.slice(name.length + 1) };
    }
  }
}
