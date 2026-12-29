import { getOwn } from "@auaust/toolkit/object";

import { resolve } from "#foundation/filesystem";
import type { ConfigResolver } from "#project/config";
import type { File, PackageName } from "#types";

/**
 * The source module `config`'s project exports at `path` when it is itself the
 * package `name`, whose build may be missing or outdated.
 */
export async function locateOwnExport(
  config: ConfigResolver,
  name: PackageName,
  path: string,
): Promise<File | undefined> {
  if (name !== (await config.resolve("name"))) {
    return;
  }

  const file = getOwn((await config.resolve("src.exports")) ?? {}, `./${path}`);

  return file === undefined ? undefined : resolve(config.context.root, file);
}
