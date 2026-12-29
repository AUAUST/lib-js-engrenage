import { join } from "@auaust/toolkit/array";
import { isPlainObject, keys } from "@auaust/toolkit/object";

import { parseToml } from "#foundation/toml";
import { pyprojectFile } from "#tools/uv/constants";
import { listPythonDirectories } from "#tools/uv/operations/listPythonDirectories.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * Returns the table `value` writes at `table`: `table` itself, or its only
 * subtable down to one holding settings; `undefined` when it holds none.
 */
function findWrittenTable(
  value: unknown,
  table: readonly string[],
): string[] | undefined {
  let current = value;

  for (const segment of table) {
    current = isPlainObject(current) ? current[segment] : undefined;
  }

  if (current === undefined) {
    return;
  }

  const written = [...table];

  while (isPlainObject(current)) {
    const [segment, ...others] = keys(current);

    if (
      segment === undefined ||
      others.length > 0 ||
      !isPlainObject(current[segment])
    ) {
      break;
    }

    written.push(segment);

    current = current[segment];
  }

  return written;
}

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

    const written = findWrittenTable(parseToml(text), table);

    if (written !== undefined) {
      shadowed.push(`- ${path}: [${join(written, ".")}]`);
    }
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
