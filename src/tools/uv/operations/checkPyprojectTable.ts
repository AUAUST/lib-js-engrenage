import { isPlainObject } from "@auaust/toolkit/object";

import { parseToml } from "#foundation/toml";
import { pyprojectFile } from "#tools/uv/constants";
import { listPythonDirectories } from "#tools/uv/operations/listPythonDirectories.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * Fails when the `pyproject.toml` of a directory of an active foreign namespace
 * selecting Python holds `table`, the tool table its synced config file `file`
 * shadows, naming `key`, the engrenage config key its settings belong under.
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

    if (value !== undefined) {
      shadowed.push(`- ${path}`);
    }
  }

  if (shadowed.length > 0) {
    throw new Error(
      [
        `[${table.join(".")}] is ignored, as the synced ${file} beside it takes precedence: move its settings under the \`${key}\` key of the engrenage config, then remove it from`,
        ...shadowed,
      ].join("\n"),
    );
  }
}
