import { doc, type AstPath, type Doc, type Printer } from "prettier";
import { parsers, printers } from "prettier/plugins/postcss";

import { filter, findLast } from "@auaust/toolkit/array";
import { mapValues } from "@auaust/toolkit/object";
import { split, trim } from "@auaust/toolkit/string";

import { isJsdocComment, parseJsdoc } from "#foundation/jsdoc";
import { findParser } from "#tools/prettier/utils/findParser.ts";
import { holdsStylesheetCode } from "#tools/prettier/utils/holdsStylesheetCode.ts";
import { printCanonicalJsdoc } from "#tools/prettier/utils/printCanonicalJsdoc.ts";
import type { TagDeclaration } from "#project/docs";
import type { AstNode, Parser, Plugin } from "#tools/prettier/types";

type PrintOptions = Parameters<Printer<AstNode>["print"]>[1];

function startsLine(text: string, offset: number): boolean {
  const lineStart = text.lastIndexOf("\n", offset - 1) + 1;

  return trim(text.slice(lineStart, offset)) === "";
}

function isPrintedAlone(
  { previous, next }: AstPath<AstNode>,
  start: number,
  { originalText, locStart }: PrintOptions,
): boolean {
  const follows = previous != null && !startsLine(originalText, start);

  const isFollowed = (
    next?.type === "css-comment" && !startsLine(originalText, locStart(next))
  );

  return !follows && !isFollowed;
}

function printComment(
  path: AstPath<AstNode>,
  options: PrintOptions,
  tags: readonly TagDeclaration[],
): Doc | undefined {
  const start = options.locStart(path.node);
  const source = options.originalText.slice(start, options.locEnd(path.node));

  if (!isJsdocComment(source) || !isPrintedAlone(path, start, options)) {
    return;
  }

  const block = parseJsdoc(source);

  if (holdsStylesheetCode(block)) {
    return;
  }

  const depth = filter(path.ancestors, ({ type }) => {
    return type !== "css-root";
  }).length;

  const printed = printCanonicalJsdoc(
    block,
    tags,
    options.printWidth - depth * options.tabWidth,
  );

  return doc.builders.join(doc.builders.hardline, split(printed, "\n"));
}

export function createStylesheetPlugin(
  plugins: readonly Plugin[],
  tags: readonly TagDeclaration[],
): Plugin {
  const base: Printer<AstNode> = (
    findLast(plugins, (plugin) => {
      return plugin.printers?.postcss !== undefined;
    })?.printers?.postcss ?? printers.postcss
  );

  const printer: Printer<AstNode> = {
    ...base,
    print(path, options, print, args) {
      const comment = path.node.type === "css-comment"
        ? printComment(path, options, tags)
        : undefined;

      return comment ?? base.print(path, options, print, args);
    },
  };

  return {
    parsers: mapValues(parsers, (stock, name): Parser => {
      return findParser(plugins, name) ?? stock;
    }),
    printers: {
      postcss: printer,
    },
  };
}
