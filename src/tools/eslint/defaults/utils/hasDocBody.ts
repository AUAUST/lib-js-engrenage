import type { TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

import { splitDocTag, type TagDeclaration } from "#project/docs";
import { findJsdocBlock } from "#tools/eslint/defaults/utils/findJsdocBlock.ts";
import { readJsdocBlock } from "#tools/eslint/defaults/utils/readJsdocBlock.ts";

/**
 * Whether the JSDoc block before `node` has a description or a public `text`
 * doc tag with a body.
 */
export function hasDocBody(
  sourceCode: SourceCode,
  node: TSESTree.Node,
  declarations: ReadonlyMap<string, TagDeclaration>,
): boolean {
  const comment = findJsdocBlock(sourceCode, node);

  if (comment === undefined) {
    return false;
  }

  const { description, tags } = readJsdocBlock(sourceCode, comment);

  return (
    description.trim() !== "" ||
    tags.some(({ name, text }) => {
      const declaration = declarations.get(name);

      if (declaration?.body !== "text" || declaration.output === "internal") {
        return false;
      }

      const split = splitDocTag(declaration, text);

      return split.ok && split.body !== "";
    })
  );
}
