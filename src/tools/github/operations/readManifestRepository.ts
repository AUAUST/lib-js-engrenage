import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { object, optional, string, union } from "valibot";

import { isString } from "@auaust/toolkit/string";

import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { parseRepository } from "#foundation/references";
import type { Directory } from "#types";

const manifestSchema = object({
  repository: optional(union([string(), object({ url: string() })])),
});

export async function readManifestRepository(
  directory: Directory,
): Promise<string | undefined> {
  const path = join(directory, "package.json");

  let manifest: unknown;

  try {
    manifest = parseJson(await readFile(path, "utf-8"), path);
  } catch {
    // @debt treats any read failure as a missing manifest instead of telling a missing file from an unreadable one
    return;
  }

  const { repository } = validate(manifestSchema, manifest, path);

  if (repository !== undefined) {
    return parseRepository(isString(repository) ? repository : repository.url);
  }
}
