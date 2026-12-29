import { isDeepStrictEqual } from "node:util";

import { every } from "@auaust/toolkit/array";

import { listEnvironmentRuntimes } from "#project/environments/operations/listEnvironmentRuntimes.ts";
import { listNamespaceEnvironments } from "#project/environments/operations/listNamespaceEnvironments.ts";
import type { Runtime } from "#project/baseline";
import type { ConfigResolver } from "#project/config";

/**
 * The runtime shared by every environment on a namespace that may hold package
 * entries; `undefined` when they differ or none resolves one.
 */
export async function resolveSharedEntriesRuntime(
  config: ConfigResolver,
): Promise<Runtime | undefined> {
  const [first, ...others] = await listEnvironmentRuntimes(
    config,
    await listNamespaceEnvironments(config, (kind) => kind.entries === true),
  );

  return every(others, ({ runtime }) => {
    return isDeepStrictEqual(runtime, first?.runtime);
  })
    ? first?.runtime
    : undefined;
}
