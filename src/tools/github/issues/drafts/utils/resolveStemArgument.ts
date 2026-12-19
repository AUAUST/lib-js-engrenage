import { parseWorkReference } from "#foundation/references";
import { resolveStem } from "#tools/github/issues/reads";
import type { DraftsContext } from "#tools/github/issues/drafts/types";

/**
 * Resolves a command's draft argument, in any form an issue or a draft takes, to
 * the stem of its draft file.
 */
export function resolveStemArgument(
  argument: string,
  context: Pick<DraftsContext, "repository" | "registry">,
): string {
  const parsed = parseWorkReference(argument);

  if (parsed === undefined) {
    throw new Error(
      `\`${argument}\` names neither an issue, such as \`123\`, \`<repo>.123\` or \`<owner>/<repo>#123\`, nor a draft, such as \`new-foo\``,
    );
  }

  return resolveStem(parsed, context).stem;
}
