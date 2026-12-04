import type { KeyScope } from "#project/config/types/KeyScope.ts";

export interface InputScope {
  readonly scope: KeyScope;
  readonly key: string;
}
