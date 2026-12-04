import { isString } from "@auaust/toolkit";

import type { SyntaxNode } from "#tools/eslint/effects/types/SyntaxNode.ts";

/**
 * The name the key `key` of a member or property statically names, `computed`
 * whether it is bracketed: an identifier written plainly or a string literal,
 * `undefined` for any other key.
 */
export function staticKeyName({
  computed,
  key,
}: {
  computed: boolean;
  key: SyntaxNode;
}): string | undefined {
  if (!computed && key.type === "Identifier") {
    return key.name;
  }

  return key.type === "Literal" && isString(key.value) ? key.value : undefined;
}
