import type { ResolvedBaseTsconfig } from "#project/tsconfig/types/ResolvedBaseTsconfig.ts";

export interface ResolvedTypescript {
  readonly tsconfig: ResolvedBaseTsconfig;
  readonly verbatimModuleSyntax: boolean;
}
