import { defined } from "@auaust/toolkit/object";
import {
  includes,
  split,
  startsWith,
  trim,
  trimStart,
} from "@auaust/toolkit/string";

import type { TagDeclaration } from "#project/docs/types";

type SplitDocTag =
  | {
      readonly ok: true;
      readonly type?: string;
      readonly subject?: string;
      readonly body: string;
    }
  | { readonly ok: false; readonly message: string };

function findTypeEnd(text: string): number | undefined {
  let depth = 0;

  for (const { 0: brace, index } of text.matchAll(/[{}]/g)) {
    if (brace === "{") {
      depth++;
    } else {
      depth--;

      if (depth === 0) {
        return index;
      }
    }
  }
}

function reject(message: string): SplitDocTag {
  return { ok: false, message };
}

export function splitDocTag(
  declaration: TagDeclaration,
  text: string,
): SplitDocTag {
  const tag = `@${declaration.name}`;

  let rest = trim(text);
  let type: string | undefined;
  let subject: string | undefined;

  if (startsWith(rest, "{")) {
    if (declaration.type === undefined) {
      return reject(`${tag} takes no type in braces.`);
    }

    const end = findTypeEnd(rest);

    if (end === undefined) {
      return reject(`${tag} has an unclosed type brace.`);
    }

    type = trim(rest.slice(1, end));
    rest = trimStart(rest.slice(end + 1));
  } else if (declaration.type === "required") {
    return reject(`${tag} requires a type in braces.`);
  }

  if (declaration.subject !== undefined) {
    const [word] = split(rest, /\s/, 1);

    if (word === undefined || word === "" || word === "-") {
      return reject(`${tag} requires a ${declaration.subject} name.`);
    }

    subject = word;

    rest = trimStart(rest.slice(word.length)).replace(/^-(?:\s+|$)/, "");
  }

  if (declaration.body === "none" && rest !== "") {
    return reject(`${tag} takes no text.`);
  }

  if (declaration.body === "inline" && includes(rest, "\n")) {
    return reject(`${tag} takes one line of text.`);
  }

  return {
    ok: true,
    ...defined({ type, subject }),
    body: rest,
  };
}
