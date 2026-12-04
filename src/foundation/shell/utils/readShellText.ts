import type { ShellWord } from "#foundation/shell/types/ShellWord.ts";

/**
 * The text `word` stands for when static, otherwise its source.
 */
export function readShellText(word: ShellWord): string {
  return word.kind === "literal" ? word.text : word.source;
}
