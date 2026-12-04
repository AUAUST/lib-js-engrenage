import { readFile } from "node:fs/promises";

import { resolveDataFile } from "#foundation/data/index.ts";
import { missingCompassTemplate } from "#tools/metalbrain/constants.ts";
import type { LoadedConfig } from "#project/config/index.ts";

export async function fillCompass(config: LoadedConfig): Promise<string> {
  const { compass } = await config.resolve("agents");

  if (compass !== undefined) {
    return compass;
  }

  const template = await readFile(
    resolveDataFile(missingCompassTemplate),
    "utf-8",
  );

  return template.trim();
}
