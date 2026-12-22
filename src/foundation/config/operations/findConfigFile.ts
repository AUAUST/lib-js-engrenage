import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { SUPPORTED_EXTENSIONS } from "c12";

import { isError } from "@auaust/toolkit";

import type { ConfigForm, ConfigLookup } from "#foundation/config/types";
import type { Directory, File } from "#types";

const configDirectory = ".config";

const absentCodes: ReadonlySet<unknown> = new Set([
  "ENOENT",
  "ENOTDIR",
  "EACCES",
  "EPERM",
]);

async function listNames(directory: Directory): Promise<ReadonlySet<string>> {
  try {
    return new Set(await readdir(directory));
  } catch (error) {
    if (isError(error) && "code" in error && absentCodes.has(error.code)) {
      return new Set();
    }

    throw error;
  }
}

async function findForm(
  directory: Directory,
  form: ConfigForm,
  { name, extensions = SUPPORTED_EXTENSIONS }: ConfigLookup,
): Promise<File[]> {
  const parent = form === "root" ? directory : join(directory, configDirectory);
  const stems = form === "root" ? [`${name}.config`] : [name, `${name}.config`];

  const names = await listNames(parent);

  return stems.flatMap((stem) => {
    const extension = extensions.find((candidate) => {
      return names.has(`${stem}${candidate}`);
    });

    return extension === undefined ? [] : join(parent, `${stem}${extension}`);
  });
}

/**
 * Finds the tool's config file `directory` holds, in any form of the lookup.
 *
 * @throws When several forms are present, naming their files.
 */
export async function findConfigFile(
  directory: Directory,
  lookup: ConfigLookup,
): Promise<File | undefined> {
  const found = await Promise.all(
    lookup.forms.map(async (form) => findForm(directory, form, lookup)),
  );

  const [file, ...others] = found.flat();

  if (others.length > 0) {
    throw new Error(
      `Several ${lookup.name} configs found: ${[file, ...others].join(" and ")}. Keep one of them.`,
    );
  }

  return file;
}
