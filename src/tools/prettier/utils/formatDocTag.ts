import { assemble, find, join } from "@auaust/toolkit/array";

import { splitDocTag, type TagDeclaration } from "#project/docs";
import { wrapDescription } from "#tools/prettier/utils/wrapDescription.ts";
import type { JsdocTag } from "#foundation/jsdoc";

function printTagBody(
  declaration: TagDeclaration,
  text: string,
  head: string,
  body: string,
  width: number,
): string {
  if (body === "") {
    return head;
  }

  if (declaration.body === "inline") {
    return `${head} ${body.replaceAll(/\s+/g, " ")}`;
  }

  if (declaration.body === "text") {
    return wrapDescription(body, width, head);
  }

  // @debt a code body's raw lines are recovered by slicing the tag text, which holds only while `splitDocTag` returns the body as the text's unmodified tail; it could return the body's offset instead
  const headText = text.slice(0, text.length - body.length);
  const lineBreak = headText.lastIndexOf("\n");

  return lineBreak === -1
    ? `${head} ${body}`
    : `${head}\n${text.slice(lineBreak + 1)}`;
}

export function formatDocTag(
  tags: readonly TagDeclaration[],
  tag: JsdocTag,
  width: number,
): JsdocTag {
  const declaration = find(tags, ({ name }) => name === tag.name);

  if (declaration === undefined) {
    return tag;
  }

  const split = splitDocTag(declaration, tag.text);

  if (!split.ok) {
    return tag;
  }

  const name = `@${tag.name}`;

  const head = join(
    assemble(
      [name],
      split.type !== undefined && [`{${split.type}}`],
      split.subject !== undefined && [split.subject],
    ),
    " ",
  );

  const printed = printTagBody(
    declaration,
    tag.text,
    split.subject === undefined || split.body === "" ? head : `${head} -`,
    split.body,
    width,
  );

  return {
    ...tag,
    text: printed.slice(name.length).replace(/^ /, ""),
  };
}
