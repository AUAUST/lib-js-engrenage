import { renderOptionPath } from "@auaust/nexus/options";
import { freeze } from "@auaust/toolkit/object";

import type { OptionSource, StructureDiagnostic } from "#batiment/report";
import type { Directory, File } from "#types";

/**
 * Resolves a statement a metafile and the config may both set for the member at
 * `dir`: the metafile's wins, a config input setting it too reported.
 */
export function resolveStatement<Value>({
  field,
  dir,
  stated,
  declared,
  diagnostics,
}: {
  field: string;
  dir: Directory;
  stated:
    { readonly value: Value | undefined; readonly file: File } | undefined;
  declared:
    { readonly value: Value; readonly config: OptionSource } | undefined;
  diagnostics: StructureDiagnostic[];
}): Value | undefined {
  if (stated?.value === undefined) {
    return declared?.value;
  }

  if (declared?.config.origin?.kind === "statement") {
    diagnostics.push(
      freeze({
        severity: "error",
        code: "config-metafile-conflict",
        message: `${dir} sets ${field} in both ${renderOptionPath(declared.config.path)} and ${stated.file}; keeping the value of ${stated.file}`,
        path: dir,
        files: freeze([stated.file]),
        config: declared.config,
      }),
    );
  }

  return stated.value;
}
