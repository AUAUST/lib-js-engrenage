import { includes } from "@auaust/toolkit/array";

import { readConfigPath } from "#project/config/utils/readConfigPath.ts";
import type { ConfigResolver, Extension } from "#project/config/types";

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

  if ("language" in when) {
    const languages = await config.resolve("environments.languages");

    return includes(languages, when.language);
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
