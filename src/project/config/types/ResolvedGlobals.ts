import type { ResolvedGlobal } from "#project/config/types/ResolvedGlobal.ts";

export interface ResolvedGlobals {
  readonly [name: string]: ResolvedGlobal;
}
