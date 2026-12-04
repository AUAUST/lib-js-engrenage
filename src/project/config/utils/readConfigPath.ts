import { getPath } from "@auaust/toolkit/object";

import type { Resolver } from "#foundation/options/index.ts";
import type { ConfigContext } from "#project/config/types/ConfigContext.ts";

export async function readConfigPath(
  config: Resolver<ConfigContext>,
  path: string,
): Promise<unknown> {
  const [key = "", ...rest] = path.split(".");

  return getPath(await config.resolve(key), rest);
}
