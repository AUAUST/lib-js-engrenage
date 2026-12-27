import { getPath } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import type { Resolver } from "#foundation/options";
import type { ConfigContext } from "#project/config/types";

export async function readConfigPath(
  config: Resolver<ConfigContext>,
  path: string,
): Promise<unknown> {
  const [key = "", ...rest] = split(path, ".");

  return getPath(await config.resolve(key), rest);
}
