import { join, map, some } from "@auaust/toolkit/array";
import { split, trim } from "@auaust/toolkit/string";

import { listCodeRanges } from "#foundation/markdown";
import type { JsdocBlock } from "#foundation/jsdoc";

const verbatimPatterns = [
  /\{$/,
  /^\}/,
  /\{[^@{}][^{}]*:[^{}]*\}$/,
  /^@[\w-]+\s.*;$/,
  /^[\w$@-]+\s*:.*;$/,
  /^([#*+/=_~-])\1{3}/,
  /([#*+/=_~-])\1{3}$/,
];

function omitMarkdownCode(text: string): string {
  let prose = "";
  let offset = 0;

  for (const { start, end } of listCodeRanges(text)) {
    prose += text.slice(offset, start);
    offset = end;
  }

  return prose + text.slice(offset);
}

// @debt disabled rules, declarations and banners are told from prose by the shape of their lines instead of a CSS parser, so a multi-line selector or value alone in a comment is taken for prose
export function holdsStylesheetCode(block: JsdocBlock): boolean {
  const body = join(
    [
      block.description,
      ...map(block.tags, ({ name, text }) => `@${name} ${text}`),
    ],
    "\n",
  );

  return some(split(omitMarkdownCode(body), "\n"), (line) => {
    const content = trim(line);

    return some(verbatimPatterns, (pattern) => pattern.test(content));
  });
}
