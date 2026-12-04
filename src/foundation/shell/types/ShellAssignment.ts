import type { ShellWord } from "#foundation/shell/types/ShellWord.ts";

export interface ShellAssignment {
  readonly name: string;
  readonly value: ShellWord;
}
