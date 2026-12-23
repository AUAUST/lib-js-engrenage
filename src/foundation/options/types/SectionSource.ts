import type { MaybePromise } from "@auaust/toolkit/types";

import type { KeyedSection } from "#foundation/options/types/KeyedSection.ts";

/**
 * Where a resolver, `Config`, loads the section of each key, refusing the keys
 * for which `refuse` returns a reason.
 */
export interface SectionSource<Config> {
  load(key: string): MaybePromise<KeyedSection<Config> | undefined>;
  refuse?(key: string, reader: Config): Promise<string | undefined>;
}
