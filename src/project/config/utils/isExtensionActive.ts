import { readConfigPath } from "#project/config/utils/readConfigPath.ts";
import type { ConfigResolver } from "#project/config/types/ConfigResolver.ts";
import type { Extension } from "#project/config/types/Extension.ts";

export async function isExtensionActive(
  { when }: Extension,
  config: ConfigResolver,
): Promise<boolean> {
  if (when === undefined) {
    return true;
  }

  if ("config" in when) {
    return (await readConfigPath(config, when.config)) === true;
  }

  if (
    when.preset !== undefined &&
    (await config.input("preset")) !== when.preset
  ) {
    return false;
  }

  if (!("installed" in when)) {
    return true;
  }

  const dependencies = await config.resolve("dependencies");

  return dependencies.hasDependency(when.installed);
}
