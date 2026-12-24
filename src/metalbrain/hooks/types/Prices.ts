import type { MessageTokens } from "#metalbrain/hooks/types/MessageTokens.ts";

/**
 * Dollars per million tokens of each kind.
 */
export type Prices = { readonly [Kind in keyof MessageTokens]: number };
