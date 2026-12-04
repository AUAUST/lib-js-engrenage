import type { ShellCommand } from "#foundation/shell/types/ShellCommand.ts";

/**
 * A word's text when static, as `literal`, ANSI-C quoting decoded; otherwise its
 * source, with the commands of a `substitution`.
 */
export type ShellWord =
  | { readonly kind: "literal"; readonly text: string }
  | {
      readonly kind: "substitution";
      readonly source: string;
      readonly commands: readonly ShellCommand[];
    }
  | { readonly kind: "pattern"; readonly source: string }
  | { readonly kind: "expansion"; readonly source: string };
