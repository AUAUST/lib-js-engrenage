import { MagicString, type SourceMap } from "magic-string";
import {
  createScanner,
  LanguageVariant,
  ScriptTarget,
  SyntaxKind,
} from "typescript";

import { isNonEmptyArray } from "@auaust/toolkit/array";
import { min } from "@auaust/toolkit/math";

import {
  findCommentLines,
  isJsdocComment,
  parseJsdoc,
  printJsdoc,
} from "#foundation/jsdoc/index.ts";

const lineSpacing = /^[\t ]*$/;

// @debt the scanner runs without a parser, so template literal types rely on hand-tracked braces; the declaration emitter or rolldown-plugin-dts should expose the comments it prints
function findJsdocRanges(code: string): [start: number, end: number][] {
  const scanner = createScanner(
    ScriptTarget.Latest,
    false,
    LanguageVariant.Standard,
    code,
  );

  const ranges: [start: number, end: number][] = [];
  const braces: boolean[] = [];

  for (
    let token = scanner.scan();
    token !== SyntaxKind.EndOfFileToken;
    token = scanner.scan()
  ) {
    if (token === SyntaxKind.MultiLineCommentTrivia) {
      if (isJsdocComment(scanner.getTokenText())) {
        ranges.push([scanner.getTokenStart(), scanner.getTokenEnd()]);
      }
    } else if (
      token === SyntaxKind.OpenBraceToken ||
      token === SyntaxKind.TemplateHead
    ) {
      braces.push(token === SyntaxKind.TemplateHead);
    } else if (
      token === SyntaxKind.CloseBraceToken &&
      braces.pop() === true &&
      scanner.reScanTemplateToken(false) === SyntaxKind.TemplateMiddle
    ) {
      braces.push(true);
    }
  }

  return ranges;
}

function findSpacingEnd(code: string, index: number): number {
  let end = index;

  while (end < code.length && lineSpacing.test(code.charAt(end))) {
    end += 1;
  }

  return end;
}

function trimTags(
  code: string,
  output: MagicString,
  [start, end]: [start: number, end: number],
  internal: ReadonlySet<string>,
) {
  const lines = findCommentLines(code, [start, end]);
  const from = lines?.[0] ?? start;
  const block = parseJsdoc(code.slice(from, end), from);
  const tags = block.tags.filter(({ name }) => !internal.has(name));

  if (tags.length === block.tags.length) {
    return;
  }

  if (block.description === "" && !isNonEmptyArray(tags)) {
    if (lines !== undefined) {
      output.remove(lines[0], min(lines[1] + 1, code.length));
    } else {
      output.remove(start, end);
    }

    return;
  }

  if (lines === undefined && !code.slice(start, end).includes("\n")) {
    for (const tag of block.tags) {
      if (!internal.has(tag.name)) {
        continue;
      }

      const [tagStart, tagEnd] = tag.range;

      output.remove(tagStart, findSpacingEnd(code, tagEnd));
    }

    return;
  }

  output.overwrite(from, end, printJsdoc({ ...block, tags }));
}

export function trimInternalTags(
  code: string,
  internal: ReadonlySet<string>,
): { code: string; map: SourceMap } | undefined {
  const output = new MagicString(code);

  for (const range of findJsdocRanges(code)) {
    trimTags(code, output, range, internal);
  }

  if (!output.hasChanged()) {
    return;
  }

  return {
    code: output.toString(),
    map: output.generateMap({ hires: "boundary" }),
  };
}
