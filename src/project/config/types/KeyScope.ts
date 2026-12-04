import type { keyScopes } from "#project/config/constants.ts";

/**
 * Where a config key resolves: `project` keys once, through the root, in every
 * scope; `scoped` keys per scope from its own layers; `inherited` keys too, over
 * the root's merged input.
 */
export type KeyScope = (typeof keyScopes)[number];
