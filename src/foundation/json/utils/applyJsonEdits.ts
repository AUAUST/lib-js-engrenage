import { isDeepStrictEqual } from "node:util";

import { parseJsonObject } from "#foundation/json/utils/parseJsonObject.ts";
import { readJsonValue } from "#foundation/json/utils/readJsonValue.ts";
import { writeJsonValue } from "#foundation/json/utils/writeJsonValue.ts";
import type { JsonEdit } from "#foundation/json/types/JsonEdit.ts";
import type { JsonIndentation } from "#foundation/json/types/JsonIndentation.ts";
import type { File } from "#types/File.ts";

export function applyJsonEdits(
  content: string,
  path: File,
  edits: readonly JsonEdit[],
  indentation: JsonIndentation,
): string {
  parseJsonObject(content, path);

  let synced = content;

  for (const { path: location, value } of edits) {
    if (!isDeepStrictEqual(readJsonValue(synced, path, location), value)) {
      synced = writeJsonValue(synced, path, location, value, indentation);
    }
  }

  return synced;
}
