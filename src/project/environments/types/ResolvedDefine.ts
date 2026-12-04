import type { ResolvedGlobals } from "#project/config/index.ts";

export interface ResolvedDefine {
  readonly types: boolean;
  readonly values: ResolvedGlobals;
}
