import { isNumber } from "@auaust/toolkit";

import { createCitationPolicy } from "#metalbrain/commands/adapters/createCitationPolicy.ts";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { RecordKind, RecordWriteOptions } from "#metalbrain/records";

/**
 * What `source`'s project checks an entry of `kind` against: the word cap the
 * kind names and the project's citation policy.
 *
 * @throws {Error} When the source holds no word cap of that name.
 */
export async function resolveRecordWriteOptions(
  source: ProjectSource,
  kind: RecordKind,
): Promise<RecordWriteOptions> {
  const { wordCaps } = await source.loadAgents();

  const wordCap = new Map(Object.entries(wordCaps)).get(kind.wordCap);

  if (!isNumber(wordCap)) {
    throw new Error(
      `No word cap "${kind.wordCap}" bounds the ${kind.name} records`,
    );
  }

  return { wordCap, citations: createCitationPolicy(source) };
}
