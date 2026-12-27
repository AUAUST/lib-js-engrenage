import { isPromise } from "@auaust/toolkit";
import { find, join, map } from "@auaust/toolkit/array";
import { defined } from "@auaust/toolkit/object";

import { splitDocTag } from "#project/docs/utils/splitDocTag.ts";
import type { JsdocTag } from "#foundation/jsdoc";
import type { DocTag, TagDeclaration } from "#project/docs/types";

type ReadDocTag =
  | {
      readonly ok: true;
      readonly tag: DocTag;
      readonly declaration: TagDeclaration;
    }
  | { readonly ok: false; readonly message: string };

function readValue(
  declaration: TagDeclaration,
  body: string,
): { readonly value: unknown } | { readonly message: string } {
  if (declaration.body === "none") {
    return { value: true };
  }

  if (declaration.schema === undefined) {
    return { value: body };
  }

  const result = declaration.schema["~standard"].validate(body);

  if (isPromise(result)) {
    throw new Error(
      `The schema of the doc tag "@${declaration.name}" validates asynchronously; doc tag schemas must validate synchronously`,
    );
  }

  if (result.issues !== undefined) {
    const issues = map(result.issues, ({ message }) => message);

    return { message: `@${declaration.name}: ${join(issues, "; ")}` };
  }

  return { value: result.value };
}

export function readDocTag(
  tags: readonly TagDeclaration[],
  tag: JsdocTag,
): ReadDocTag {
  const declaration = find(tags, ({ name }) => name === tag.name);

  if (declaration === undefined) {
    return { ok: false, message: `@${tag.name} is not a declared doc tag.` };
  }

  const split = splitDocTag(declaration, tag.text);

  if (!split.ok) {
    return split;
  }

  const read = readValue(declaration, split.body);

  if ("message" in read) {
    return { ok: false, message: read.message };
  }

  const { type, subject } = split;

  return {
    ok: true,
    tag: {
      name: tag.name,
      ...defined({ type, subject }),
      value: read.value,
    },
    declaration,
  };
}
