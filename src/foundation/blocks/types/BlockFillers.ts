import type { MaybePromise } from "@auaust/toolkit/types";

/**
 * Fills generated blocks by directive: each `@<directive>` marker calls the
 * filler of that name with its arguments; the returned content replaces the
 * block's, `undefined` keeping it.
 */
export type BlockFillers = Record<
  string,
  (...args: string[]) => MaybePromise<string | undefined>
>;
