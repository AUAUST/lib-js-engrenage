import {
  readShellLiteral,
  readShellProgram,
  type ShellWord,
} from "#foundation/shell/index.ts";

/**
 * The index of the `gh` program word running one of `commands`, or `-1`.
 */
export function findGhCommand(
  words: readonly ShellWord[],
  commands: readonly string[],
): number {
  return words.findIndex((word, index) => {
    return (
      readShellProgram(word) === "gh" &&
      commands.includes(readShellLiteral(words[index + 1]) ?? "")
    );
  });
}
