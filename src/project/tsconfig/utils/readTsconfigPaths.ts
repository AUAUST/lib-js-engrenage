import { readJsonValue } from "#foundation/json";
import type { LoadedConfig } from "#project/config";
import type { Paths } from "#project/tsconfig/types";
import type { File } from "#types";

export async function readTsconfigPaths(
  config: LoadedConfig,
  file: File,
): Promise<Paths> {
  const filesystem = config.context.filesystem;

  const current = await filesystem.read(file);

  const paths = current === undefined
    ? undefined
    : readJsonValue(current, file, ["compilerOptions", "paths"]);

  // @debt hand-written paths are cast instead of validated against a schema
  return paths === undefined ? {} : (paths as Paths);
}
