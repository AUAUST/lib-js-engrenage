import type { MaybePromise } from "@auaust/toolkit/types";

import type { Resolver } from "#foundation/options/apis/Resolver.ts";
import type { KeyedSection } from "#foundation/options/types/KeyedSection.ts";

/**
 * Where a resolver loads the section of each key, refusing the keys for which
 * `refuse` returns a reason.
 */
export interface SectionSource<Context = unknown> {
  load(key: string): MaybePromise<KeyedSection | undefined>;
  refuse?(key: string, reader: Resolver<Context>): Promise<string | undefined>;
}
