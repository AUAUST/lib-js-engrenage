import { includes } from "@auaust/toolkit/array";

import { classNodeTypes } from "#batiment/typescript/effects/constants";
import { isInvokedBy } from "#batiment/typescript/effects/utils/isInvokedBy.ts";
import { isWritten } from "#batiment/typescript/effects/utils/isWritten.ts";
import { runnerOf } from "#batiment/typescript/effects/utils/runnerOf.ts";
import { staticKeyName } from "#batiment/typescript/effects/utils/staticKeyName.ts";
import type {
  SyntaxAccess,
  SyntaxNode,
} from "#batiment/typescript/effects/types";

const transparentTypes: ReadonlySet<string> = new Set([
  "ChainExpression",
  "TSNonNullExpression",
]);

function memberName(member: SyntaxNode): string | undefined {
  if (member.type !== "MemberExpression") {
    return;
  }

  return staticKeyName({ computed: member.computed, key: member.property });
}

/**
 * How `identifier`, `ancestors` its ancestors, is used; `undefined` when
 * it is written.
 */
export function accessOf(
  ancestors: readonly SyntaxNode[],
  identifier: SyntaxNode,
): SyntaxAccess | undefined {
  const members: string[] = [];

  let child = identifier;

  for (let index = ancestors.length - 1; index >= 0; index -= 1) {
    const parent = ancestors[index];

    if (parent === undefined) {
      return;
    }

    const named = parent.type === "MemberExpression" && parent.object === child;
    const name = named ? memberName(parent) : undefined;

    if (name !== undefined) {
      members.push(name);
    } else if (named || !transparentTypes.has(parent.type)) {
      if (isWritten([...ancestors.slice(0, index + 1), child])) {
        return;
      }

      const invoked = isInvokedBy(parent, child);

      return {
        site: invoked ? parent : child,
        members,
        invoked,
        runner: invoked && includes(classNodeTypes, parent.type)
          ? parent
          : runnerOf([...ancestors.slice(0, index + 1), child]),
      };
    }

    child = parent;
  }
}
