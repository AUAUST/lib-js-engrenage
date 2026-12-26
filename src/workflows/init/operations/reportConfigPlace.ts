import { basename, dirname, extname, join, resolve } from "node:path";

import { engrenageConfigFile } from "#constants";
import type { LoadedConfig } from "#project/config";

/**
 * Tells a project keeping its engrenage config elsewhere than the directory init
 * creates it in where new projects hold it; its own place stays accepted.
 *
 * @effectful
 */
export function reportConfigPlace({
  context: { root, configFile, reporter },
}: LoadedConfig): void {
  if (
    configFile === undefined ||
    dirname(configFile) === resolve(root, dirname(engrenageConfigFile))
  ) {
    return;
  }

  const place = join(
    dirname(engrenageConfigFile),
    `${basename(engrenageConfigFile, extname(engrenageConfigFile))}${extname(configFile)}`,
  );

  reporter.log(
    `${basename(configFile)} is accepted where it is; new projects hold it as ${place}. To move it there, adjust its relative imports and run engrenage sync.`,
  );
}
