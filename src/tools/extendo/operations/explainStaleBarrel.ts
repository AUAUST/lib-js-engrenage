import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

import { isError, isString } from "@auaust/toolkit";
import { find, some } from "@auaust/toolkit/array";
import { hasErrorCode } from "@auaust/toolkit/error";
import { split, startsWith } from "@auaust/toolkit/string";

import { resolveImportedFile } from "#tools/extendo/operations/resolveImportedFile.ts";
import {
  barrelDirective,
  barrelHeader,
  typescriptComments,
} from "#tools/typescript/constants";

const missingModuleCode = "ERR_MODULE_NOT_FOUND";

const importedFromPattern = / imported from (?<importer>.+)$/u;

const missingExportPattern = /^The requested module '(?<specifier>[^']+)' does not provide an export named '(?<name>[^']+)'$/u;

const importerPattern = /^(?<url>file:\/\/\S+?):\d+$/mu;

const specifierPattern = / from "(?<specifier>[^"]+)";$/u;

// @debt repeats the marker form `toBlockSyntax` and `formatBlockMarker` own, as this module loads before the barrels they are reached through
const barrelMarker = `${typescriptComments.lineComment} @${barrelDirective} `;

const regeneration = "the barrel is loaded before `engrenage sync` can regenerate it, so fix it by hand";

function display(file: string): string {
  return relative(process.cwd(), file);
}

function readBarrel(file: string): string | undefined {
  if (!existsSync(file)) {
    return;
  }

  const content = readFileSync(file, "utf-8");

  const isBarrel = (
    startsWith(content, barrelHeader) ||
    some(split(content, "\n"), (line) => startsWith(line, barrelMarker))
  );

  return isBarrel ? content : undefined;
}

function findListingLine(
  content: string,
  importer: string,
  missing: string,
): string | undefined {
  return find(split(content, "\n"), (line) => {
    const specifier = specifierPattern.exec(line)?.groups?.specifier;

    return (
      specifier !== undefined &&
      resolveImportedFile(importer, specifier) === missing
    );
  });
}

function explainMissingModule(error: Error): string | undefined {
  const importer = importedFromPattern.exec(error.message)?.groups?.importer;

  if (
    !hasErrorCode(error, missingModuleCode) ||
    !("url" in error && isString(error.url)) ||
    importer === undefined
  ) {
    return;
  }

  const content = readBarrel(importer);

  if (content === undefined) {
    return;
  }

  const missing = fileURLToPath(error.url);
  const line = findListingLine(content, importer, missing);
  const listing = line === undefined ? "its line" : `\`${line}\``;

  return `The barrel ${display(importer)} lists ${display(missing)}, which does not exist; ${regeneration}: delete ${listing} or point it to the module's new path, then run \`engrenage sync\`.`;
}

function explainMissingExport(error: Error): string | undefined {
  const {
    specifier,
    name,
  } = missingExportPattern.exec(error.message)?.groups ?? {};

  const url = importerPattern.exec(error.stack ?? "")?.groups?.url;

  if (specifier === undefined || name === undefined || url === undefined) {
    return;
  }

  const importer = fileURLToPath(url);

  let barrel: string;

  try {
    barrel = createRequire(importer).resolve(specifier);
  } catch {
    return;
  }

  if (readBarrel(barrel) === undefined) {
    return;
  }

  return `${display(importer)} imports \`${name}\` from "${specifier}", but the barrel ${display(barrel)} does not export it yet; ${regeneration}: add a line exporting \`${name}\` to ${display(barrel)}, written like its other lines, then run \`engrenage sync\`.`;
}

/**
 * Explains a module-load failure caused by a stale generated barrel, which
 * `engrenage sync` cannot repair because loading the barrel fails first.
 *
 * @returns The hand fix, or `undefined` when the failure is not a stale barrel.
 */
export function explainStaleBarrel(error: unknown): string | undefined {
  if (!isError(error)) {
    return;
  }

  return explainMissingModule(error) ?? explainMissingExport(error);
}
