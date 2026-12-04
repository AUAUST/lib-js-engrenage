import type { ResolvedGlobals } from "#project/config";

export interface ResolvedDefine {
  readonly types: boolean;
  readonly values: ResolvedGlobals;
}
