import { filter, map } from "@auaust/toolkit/array";

import { relativeWithin } from "#foundation/filesystem";
import { listTsconfigTargets } from "#tools/typescript/operations/listTsconfigTargets.ts";
import type { ConfigResolver, FileLocation } from "#project/config";

export async function locateEnvironmentTsconfigs(
  config: ConfigResolver,
): Promise<FileLocation | undefined> {
  const targets = await listTsconfigTargets(config);

  const globs = map(
    filter(targets, ({ key }) => {
      return key !== "base";
    }),
    ({ file }) => {
      return relativeWithin(config.context.root, file);
    },
  );

  return globs.length === 0 ? undefined : { globs };
}
