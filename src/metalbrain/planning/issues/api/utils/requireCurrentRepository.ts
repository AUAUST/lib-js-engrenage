import { assemble } from "@auaust/toolkit/array";

/**
 * `repository`, the current repository, which `subject` needs.
 *
 * @throws {Error} When `repository` is `undefined`, naming `option`, where the
 * host states it, and ending with `hint` when given.
 */
export function requireCurrentRepository(
  repository: string | undefined,
  subject: string,
  {
    option,
    hint,
  }: { readonly option: string; readonly hint?: string | undefined },
): string {
  if (repository === undefined) {
    throw new Error(
      assemble(
        [
          `${subject} needs the current repository: set ${option} or add an \`origin\` remote`,
        ],
        hint !== undefined && [hint],
      ).join("; "),
    );
  }

  return repository;
}
