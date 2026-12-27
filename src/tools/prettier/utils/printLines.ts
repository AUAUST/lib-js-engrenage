import { doc, type Doc, type ParserOptions } from "prettier";

import { split } from "@auaust/toolkit/string";

import type { AstNode } from "#tools/prettier/types";

// @debt sub-docs are printed to text while the doc is built, to measure widths `fits` cannot reach
export function printLines(
  target: Doc,
  options: ParserOptions<AstNode>,
  printWidth: number,
): readonly string[] {
  return split(
    doc.printer.printDocToString(target, { ...options, printWidth }).formatted,
    "\n",
  );
}
