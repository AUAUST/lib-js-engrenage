import { packageJsonFile } from "#constants";
import { declareSection } from "#foundation/options";
import { locateFile, type ConfigResolver } from "#project/config";
import type { File } from "#types/File.ts";

export const packageJsonPathSection = declareSection({
  live: true,
  resolve(_input, config: ConfigResolver): Promise<File | undefined> {
    return locateFile(config.context, packageJsonFile, false);
  },
});
