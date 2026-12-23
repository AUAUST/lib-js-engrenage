import { parseWorkReference } from "#foundation/references";
import { resolveStem } from "#metalbrain/planning/issues/reads";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

/**
 * The stem of the draft file of the issue or draft `reference` names, in any
 * form one takes: equal for two references naming the same one.
 *
 * @throws {Error} When it names neither, or an unknown repository.
 */
export function resolveReferenceStem(
  reference: string,
  context: Pick<DraftsContext, "repository" | "registry">,
): string {
  const parsed = parseWorkReference(reference);

  if (parsed === undefined) {
    throw new Error(
      `\`${reference}\` names neither an issue, such as \`123\`, \`<repo>.123\` or \`<owner>/<repo>#123\`, nor a draft, such as \`new-foo\``,
    );
  }

  return resolveStem(parsed, context).stem;
}
