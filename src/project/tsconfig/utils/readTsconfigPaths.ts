import { readJsonValue } from "#foundation/json/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Paths } from "#project/tsconfig/types/Paths.ts";
import type { File } from "#types/File.ts";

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
