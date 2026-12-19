import { isNumber } from "@auaust/toolkit";

import { createCitationPolicy } from "#tools/metalbrain/adapters/createCitationPolicy.ts";
import type { RecordKind, RecordWriteOptions } from "#metalbrain/records";
import type { LoadedConfig } from "#project/config";

/**
 * What `config`'s project checks an entry of `kind` against: the word cap the
 * kind names and the project's citation policy.
 *
 * @throws {Error} When the config holds no word cap of that name.
 */
export async function resolveRecordWriteOptions(
  config: LoadedConfig,
  kind: RecordKind,
): Promise<RecordWriteOptions> {
  const { wordCaps } = await config.resolve("agents");

  const wordCap = new Map(Object.entries(wordCaps)).get(kind.wordCap);

  if (!isNumber(wordCap)) {
    throw new Error(
      `No word cap "${kind.wordCap}" bounds the ${kind.name} records`,
    );
  }

  return { wordCap, citations: createCitationPolicy(config) };
}
