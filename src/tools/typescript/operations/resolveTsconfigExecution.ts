import { getOwn } from "@auaust/toolkit/object";

import { toTsconfigEnvironment } from "#tools/typescript/utils/toTsconfigEnvironment.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { ResolvedExecution } from "#project/environments/index.ts";
import type { TsconfigKey } from "#project/tsconfig/index.ts";
import type { Directory } from "#types/Directory.ts";

/**
 * The execution of the registered environment the tsconfig of `key` checks,
 * resolved through the config of its `scope`; `undefined` when none is registered
 * there under its name.
 */
export async function resolveTsconfigExecution(
  config: LoadedConfig,
  { key, scope }: { key: TsconfigKey; scope: Directory },
): Promise<ResolvedExecution | undefined> {
  const scoped = await config.context.scope(scope);

  return getOwn(
    await scoped.resolve("environments.execution"),
    toTsconfigEnvironment(key),
  );
}
