import type { Doc } from "prettier";

import { isArray, isObject } from "@auaust/toolkit";
import { last } from "@auaust/toolkit/array";

// @debt parentheses are recognized by the `(`…`)` array Prettier wraps a doc in, not by Prettier's own `needsParens`, which no API exposes
export function isParenthesized(target: Doc): boolean {
  if (isArray(target)) {
    return target[0] === "(" && last(target) === ")";
  }

  return (
    isObject(target) &&
    target.type === "label" &&
    isParenthesized(target.contents)
  );
}
