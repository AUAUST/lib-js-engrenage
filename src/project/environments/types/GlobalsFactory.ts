import type { DefineContext } from "#project/environments/types/DefineContext.ts";

export type GlobalsFactory = (
  context: DefineContext,
) => Readonly<Record<string, unknown>>;
