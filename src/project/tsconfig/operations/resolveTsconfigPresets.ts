import { dirname } from "node:path";

import { engrenage } from "#constants";
import { resolveDataFile } from "#foundation/data";
import type { Directory } from "#types/Directory.ts";

export function resolveTsconfigPresets(): Directory {
  return dirname(resolveDataFile(`${engrenage}/tsconfig/base.json`));
}
