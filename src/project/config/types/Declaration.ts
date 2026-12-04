import type { declarationKey } from "#project/config/constants";

export interface Declaration {
  readonly [declarationKey]: true;
  readonly type: string;
  readonly description: string | undefined;
}
