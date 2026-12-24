import { posix } from "node:path";

import { deepEquals } from "@auaust/toolkit/general";
import { freeze } from "@auaust/toolkit/object";

import type { StructureDiagnostic } from "#batiment/report";
import type { File } from "#types";

interface StatedField<Value> {
  readonly value: Value;
  readonly file: File;
}

/**
 * Finds the value `metafiles` set for the field `read` takes from each:
 * the first one setting it wins, another differing is reported as a
 * `metafile-field-conflict`.
 */
export function findMetafileField<
  Metafile extends { readonly file: File },
  Value,
>({
  metafiles,
  field,
  read,
  diagnostics,
}: {
  metafiles: readonly Metafile[];
  field: string;
  read(metafile: Metafile): Value | undefined;
  diagnostics: StructureDiagnostic[];
}): StatedField<Value> | undefined {
  let found: StatedField<Value> | undefined;

  for (const metafile of metafiles) {
    const { file } = metafile;
    const value = read(metafile);

    if (value === undefined) {
      continue;
    }

    if (found === undefined) {
      found = { value, file };
    } else if (!deepEquals(found.value, value)) {
      diagnostics.push(
        freeze({
          severity: "error",
          code: "metafile-field-conflict",
          message: `${posix.dirname(found.file)} sets ${field} in both ${found.file} and ${file}; keeping the value of ${found.file}`,
          path: posix.dirname(file),
          files: freeze([found.file, file]),
        }),
      );
    }
  }

  return found;
}
