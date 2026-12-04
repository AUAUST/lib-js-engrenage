import type { ShellWord } from "#foundation/shell/types/ShellWord.ts";

/**
 * The text `word` stands for, only when static.
 */
export function readShellLiteral(
  word: ShellWord | undefined,
): string | undefined {
  return word?.kind === "literal" ? word.text : undefined;
}
