import { readShellText } from "#foundation/shell/utils/readShellText.ts";
import type { ShellWord } from "#foundation/shell/types/ShellWord.ts";

/**
 * The name of the program `word` runs, its path dropped, as `gh` for
 * `/opt/homebrew/bin/gh` or `~/bin/gh`.
 */
export function readShellProgram(
  word: ShellWord | undefined,
): string | undefined {
  return word === undefined ? undefined : readShellText(word).split("/").pop();
}
