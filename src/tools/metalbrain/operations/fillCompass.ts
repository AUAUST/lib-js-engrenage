import { missingCompass } from "#tools/metalbrain/constants";
import type { LoadedConfig } from "#project/config";

export async function fillCompass(config: LoadedConfig): Promise<string> {
  const { compass } = await config.resolve("agents");

  return compass ?? missingCompass;
}
