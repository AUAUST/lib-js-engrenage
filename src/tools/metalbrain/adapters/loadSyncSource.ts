import { cacheAsync } from "@auaust/toolkit/function";

import { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";

/**
 * What syncing `config`'s project reads, over the files it staged, from
 * metalbrain's own config.
 *
 * @throws {Error} The project lacks metalbrain's package or config.
 */
export const loadSyncSource = cacheAsync(loadDeclaredSource);
