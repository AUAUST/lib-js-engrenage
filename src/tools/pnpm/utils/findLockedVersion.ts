import valid from "semver/functions/valid.js";
import { looseObject, optional, record, string } from "valibot";
import { parse } from "yaml";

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

function parseLockfile(content: string, file: File): unknown {
  try {
    return parse(content);
  } catch (error) {
    throw new Error(`Cannot read ${file}`, { cause: error });
  }
}

/**
 * The version of `name` the lockfile `content` locks for the workspace root,
 * without its peer suffix; `undefined` when it locks none, a `link:` included.
 *
 * @throws {Error} `content` is no YAML or breaks the lockfile's shape,
 * naming `file`.
 */
export function findLockedVersion(
  content: string,
  name: string,
  file: File,
): string | undefined {
  const {
    importers,
  } = validate(lockfileSchema, parseLockfile(content, file), file);

  const importer = importers?.[rootImporter];

  const locked = (
    importer?.dependencies?.[name] ??
    importer?.devDependencies?.[name] ??
    importer?.optionalDependencies?.[name]
  );

  const [version] = locked?.version.split("(", 1) ?? [];

  return version == null ? undefined : (valid(version) ?? undefined);
}
