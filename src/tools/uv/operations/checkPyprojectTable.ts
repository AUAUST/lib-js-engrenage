import { join } from "@auaust/toolkit/array";
import { isPlainObject, keys } from "@auaust/toolkit/object";

import { parseToml } from "#foundation/toml";
import { pyprojectFile } from "#tools/uv/constants";
import { listPythonDirectories } from "#tools/uv/operations/listPythonDirectories.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * Fails when a Python directory's `pyproject.toml` holds `table`, the tool table
 * the synced `file` shadows, naming `key`, the engrenage config key its settings
 * belong under, and the table each file writes: `table`, or its only subtable
 * down to one holding settings.
 */
export async function checkPyprojectTable(
  config: LoadedConfig,
  {
    table,
    file,
    key,
  }: {
    table: readonly string[];
    file: File;
    key: string;
  },
): Promise<void> {
  const directories = await listPythonDirectories(config);

  const shadowed: string[] = [];

  for (const { dir } of directories) {
    const path = `${dir}/${pyprojectFile}`;

    const text = await config.context.filesystem.read(path);

    if (text === undefined) {
      continue;
    }

    let value: unknown = parseToml(text);

    for (const segment of table) {
      value = isPlainObject(value) ? value[segment] : undefined;
    }

    if (value === undefined) {
      continue;
    }

    const written = [...table];

    let only = isPlainObject(value) ? keys(value) : [];

    while (
      isPlainObject(value) &&
      only.length === 1 &&
      isPlainObject(value[only[0] ?? ""])
    ) {
      const [segment = ""] = only;

      written.push(segment);

      value = value[segment];

      only = isPlainObject(value) ? keys(value) : [];
    }

    shadowed.push(`- ${path}: [${join(written, ".")}]`);
  }

  if (shadowed.length > 0) {
    throw new Error(
      join(
        [
          `These tables are ignored, as the synced ${file} beside each takes precedence: move their settings under the \`${key}\` key of the engrenage config, then remove them:`,
          ...shadowed,
        ],
        "\n",
      ),
    );
  }
}
