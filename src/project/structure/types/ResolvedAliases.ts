import type { Alias } from "#batiment/structure";

export interface ResolvedAliases {
  readonly enabled: boolean;
  readonly global: readonly Alias[];
  readonly src: readonly Alias[];
}
