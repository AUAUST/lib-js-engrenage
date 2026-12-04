import type { File } from "#types";

export interface MetadataField<Value> {
  readonly value: Value;
  readonly file: File;
}
