import type { JsonValue } from "#foundation/json/types/JsonValue.ts";

export interface JsonObject {
  readonly [key: string]: JsonValue | undefined;
}
