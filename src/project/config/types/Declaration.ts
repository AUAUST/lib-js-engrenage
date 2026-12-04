import type { declarationKey } from "#project/config/constants.ts";

export interface Declaration {
  readonly [declarationKey]: true;
  readonly type: string;
  readonly description: string | undefined;
}
