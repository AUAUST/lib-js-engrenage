import valid from "semver/functions/valid.js";
import { looseObject, optional, record, string } from "valibot";
import { parseAllDocuments } from "yaml";

import { find, flatMap, map } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { validate } from "#foundation/options";
import type { File } from "#types";

const dependenciesSchema = optional(
  record(string(), looseObject({ version: string() })),
);

const lockfileSchema = looseObject({
  importers: optional(
    record(
      string(),
      looseObject({
        dependencies: dependenciesSchema,
        devDependencies: dependenciesSchema,
        optionalDependencies: dependenciesSchema,
      }),
    ),
  ),
});

const rootImporter = ".";

function parseLockfile(content: string, file: File): unknown[] {
  const documents = parseAllDocuments(content);

  const [error] = flatMap(documents, ({ errors }) => errors);

  if (error != null) {
    throw new Error(`Cannot read ${file}`, { cause: error });
  }

  return map(documents, (document) => document.toJS());
}

function findInDocument(
  document: unknown,
  name: string,
  file: File,
): string | undefined {
  const { importers } = validate(lockfileSchema, document, file);

  const importer = importers?.[rootImporter];

  return (
    importer?.dependencies?.[name] ??
    importer?.devDependencies?.[name] ??
    importer?.optionalDependencies?.[name]
  )?.version;
}

/**
 * The version of `name` the lockfile `content` locks for the workspace root,
 * without its peer suffix; `undefined` when it locks none, a `link:` included.
 * Reads every YAML document of `content`, as pnpm 12 writes the package manager's
 * own document before the project's.
 *
 * @throws {Error} `content` is no YAML or breaks the lockfile's shape,
 * naming `file`.
 */
export function findLockedVersion(
  content: string,
  name: string,
  file: File,
): string | undefined {
  const locked = find(
    map(parseLockfile(content, file), (document) => {
      return findInDocument(document, name, file);
    }),
    (version) => version != null,
  );

  const [version] = split(locked, "(", 1) ?? [];

  return version == null ? undefined : (valid(version) ?? undefined);
}
