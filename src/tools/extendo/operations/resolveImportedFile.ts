import { readFileSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { isPlainObject } from "@auaust/toolkit";
import { get } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { resolveSubpathImport } from "#foundation/modules";
import type { SubpathImports } from "#project/package";
import type { File } from "#types";

function readImports(manifest: string): SubpathImports {
  const imports: unknown = get(
    JSON.parse(readFileSync(manifest, "utf-8")),
    "imports",
  );

  return isPlainObject(imports) ? imports : {};
}

/**
 * Returns the file `specifier` names in `importer`, existing or not: a relative
 * path, or a `#` import of the nearest manifest; `undefined` for any other.
 */
export function resolveImportedFile(
  importer: File,
  specifier: string,
): File | undefined {
  if (startsWith(specifier, ".")) {
    return resolve(dirname(importer), specifier);
  }

  if (!startsWith(specifier, "#")) {
    return;
  }

  const manifest = findPackageJSON(pathToFileURL(importer));

  if (manifest === undefined) {
    return;
  }

  const target = resolveSubpathImport(readImports(manifest), specifier);

  return target === undefined ? undefined : resolve(dirname(manifest), target);
}
