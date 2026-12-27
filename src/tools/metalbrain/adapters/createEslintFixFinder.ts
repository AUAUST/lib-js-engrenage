import { every } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";
import type { BinaryTrapFinder } from "@auaust/metalbrain/runtimes";

import { readShellLiteral } from "#foundation/shell";

/**
 * Creates the finder of engrenage's fixing `command` run without files, which
 * lints the whole project.
 */
export function createEslintFixFinder(command: string): BinaryTrapFinder {
  return (name, [subcommand, ...files]) => {
    if (
      name === "engrenage" &&
      readShellLiteral(subcommand) === command &&
      every(files, (arg) => {
        return startsWith(readShellLiteral(arg), "-");
      })
    ) {
      return `\`pnpm engrenage ${command}\` without files lints the whole project: name the files to lint`;
    }
  };
}
