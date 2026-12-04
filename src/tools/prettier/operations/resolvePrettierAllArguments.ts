import { flatMap } from "@auaust/toolkit/iterable";

import { findDirectories } from "#foundation/filesystem/index.ts";
import { listLocationGlobs, type LoadedConfig } from "#project/config/index.ts";
import { readEnvironments } from "#project/environments/index.ts";
import { resolvePrettierArguments } from "#tools/prettier/operations/resolvePrettierArguments.ts";

export async function resolvePrettierAllArguments(
  config: LoadedConfig,
  args: readonly string[],
): Promise<string[]> {
  const [
    environments,
    groups,
    resources,
    filesystem,
    resolve,
  ] = await Promise.all([
    readEnvironments(config),
    config.resolve("workspaces"),
    config.resolve("resources"),
    config.context.filesystem,
    config.context.path,
  ]);

  const directories = [
    ...flatMap(environments, ({ environment }) => environment.dirs),
    ...flatMap(groups, ({ dirs }) => dirs),
  ];

  const files = [
    ...flatMap(environments, ({ environment }) => {
      return environment.rootFiles ?? [];
    }),
    ...flatMap(resources.list({ formatted: true }), ({ location }) => {
      return listLocationGlobs(location);
    }),
  ];

  const paths = [
    ...(await findDirectories(filesystem, directories)),
    ...(await filesystem.glob(files)),
  ];

  return [
    ...resolvePrettierArguments(args),
    ...paths.map((path) => resolve(path)),
  ];
}
