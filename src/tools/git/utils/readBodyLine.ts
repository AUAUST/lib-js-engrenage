import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { toLowerCase } from "@auaust/toolkit/string";

import {
  parseRepository,
  type CommitReference,
  type ReferenceContext,
} from "#foundation/references";
import { parseCommitReferenceLine } from "#tools/git/utils/parseCommitReferenceLine.ts";
import type { BodyLine } from "#tools/git/types";

async function resolveReference(
  { relation, issue }: CommitReference,
  context: ReferenceContext,
): Promise<CommitReference | undefined> {
  if (issue.repository === undefined) {
    return { relation, issue };
  }

  let repository = parseRepository(issue.repository);

  if (repository === undefined) {
    const registry = await context.registry();

    repository = registry.get(issue.repository);
  }

  if (repository === undefined) {
    return;
  }

  const current = await context.repository();

  return {
    relation,
    issue: {
      ...issue,
      repository: toLowerCase(repository) === toLowerCase(current)
        ? undefined
        : repository,
    },
  };
}

/**
 * Reads the references a body line holds, each repository resolved to its
 * `owner/repo` form, or left out when it is the current one.
 */
export async function readBodyLine(
  text: string,
  context: ReferenceContext,
): Promise<BodyLine> {
  const references = await awaitAll(
    map(parseCommitReferenceLine(text) ?? [], (reference) => {
      return resolveReference(reference, context);
    }),
  );

  const resolved = filter(references, (reference) => reference !== undefined);

  return {
    text,
    references: resolved.length === references.length ? resolved : [],
  };
}
