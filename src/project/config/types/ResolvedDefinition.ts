import type { JsonValue } from "#foundation/json/index.ts";
import type { GlobalScope } from "#project/config/types/GlobalScope.ts";

export interface ResolvedDefinition {
  readonly kind: "definition";
  readonly expression: string;
  readonly value: JsonValue;
  readonly exact: boolean;
  readonly type: string | undefined;
  readonly scope: GlobalScope;
  readonly description: string | undefined;
}
