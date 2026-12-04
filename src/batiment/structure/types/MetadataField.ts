import type { File } from "#types/File.ts";

export interface MetadataField<Value> {
  readonly value: Value;
  readonly file: File;
}
