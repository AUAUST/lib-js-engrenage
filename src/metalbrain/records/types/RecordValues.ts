import type { RecordFields } from "#metalbrain/records/types/RecordFields.ts";
import type { RecordFieldType } from "#metalbrain/records/types/RecordFieldType.ts";

type KeysOf<Fields extends RecordFields, Type extends RecordFieldType> = {
  [Key in keyof Fields]: Fields[Key]["type"] extends Type ? Key : never;
}[keyof Fields];

/**
 * A new entry's field values: a text per `text` field, an optional one per `line`
 * field, an optional list per other; loose for fields known only at runtime.
 */
export type RecordValues<
  Fields extends RecordFields,
> = string extends keyof Fields
  ? Readonly<Record<string, string | readonly string[] | undefined>>
  : {
      readonly [Key in KeysOf<Fields, "text">]: string;
    } & {
      readonly [Key in KeysOf<Fields, "line">]?: string | undefined;
    } & {
      readonly [
        Key in Exclude<keyof Fields, KeysOf<Fields, "text" | "line">>
      ]?: readonly string[] | undefined;
    };
