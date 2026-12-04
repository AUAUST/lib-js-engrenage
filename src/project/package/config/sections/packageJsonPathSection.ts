import { packageJsonFile } from "#constants";
import { declareSection } from "#foundation/options/index.ts";
import { locateFile, type ConfigResolver } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

export const packageJsonPathSection = declareSection({
  live: true,
  resolve(_input, config: ConfigResolver): Promise<File | undefined> {
    return locateFile(config.context, packageJsonFile, false);
  },
});
