import { findRegisteredRepository } from "#foundation/references/utils/findRegisteredRepository.ts";
import { parseRepository } from "#foundation/references/utils/parseRepository.ts";
import type {
  IssueReference,
  ReferenceContext,
} from "#foundation/references/types";

async function locateRepository(
  reference: string | undefined,
  { repository, registry }: ReferenceContext,
) {
  if (reference === undefined) {
    const current = await repository();

    if (current === undefined) {
      throw new Error(
        "The current repository is unknown: set `repository` in package.json or add an `origin` remote",
      );
    }

    return current;
  }

  return (
    parseRepository(reference) ??
    findRegisteredRepository(await registry(), reference).repository
  );
}

/**
 * The full repository and number of the issue `reference` names, a full repository
 * name taken as written, registered or not.
 *
 * @throws {Error} When its short name is not registered, or it names no repository
 * and the current one is unknown.
 */
export async function locateIssue(
  { repository, number }: IssueReference,
  context: ReferenceContext,
): Promise<{ readonly repository: string; readonly number: number }> {
  return {
    repository: await locateRepository(repository, context),
    number,
  };
}
