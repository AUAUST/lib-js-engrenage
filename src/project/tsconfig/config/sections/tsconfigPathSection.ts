import { declareSection } from "#foundation/options/index.ts";
import { locateTsconfigPath } from "#project/tsconfig/operations/locateTsconfigPath.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

export const tsconfigPathSection = declareSection({
  live: true,
  resolve(_input, config: ConfigResolver): Promise<File | undefined> {
    return locateTsconfigPath(config);
  },
});
