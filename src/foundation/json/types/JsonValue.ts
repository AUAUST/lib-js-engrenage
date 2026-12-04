import type { JsonObject } from "#foundation/json/types/JsonObject.ts";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | JsonObject;
