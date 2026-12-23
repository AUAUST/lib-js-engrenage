import type { Node as TsNode } from "typescript";

import type { EffectHost } from "#batiment/typescript/effects/ports";

/**
 * The invocation level the first valid effect doc tag of `node` declares,
 * `undefined` when it carries none.
 */
export function readDeclaredLevel(
  node: TsNode,
  { compiler, levelOfTag }: EffectHost,
): string | undefined {
  for (const tag of compiler.getJSDocTags(node)) {
    const level = levelOfTag({
      name: tag.tagName.text,
      text: compiler.getTextOfJSDocComment(tag.comment) ?? "",
    });

    if (level !== undefined) {
      return level;
    }
  }
}
