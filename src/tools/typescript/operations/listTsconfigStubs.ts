import { posix } from "node:path";

import { tsconfigFile } from "#constants";
import type { LoadedConfig } from "#project/config/index.ts";
import type { TsconfigTarget } from "#project/tsconfig/index.ts";
import type { TsconfigStub } from "#tools/typescript/types/TsconfigStub.ts";

async function listTargetStubs(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly TsconfigStub[]> {
  const { instance } = target;

  if (instance?.environment !== target.key) {
    return [];
  }

  const stubs: TsconfigStub[] = [];

  for (const dir of instance.dirs) {
    const file = posix.join(dir, tsconfigFile);

    if (
      dir !== instance.scope &&
      file !== target.file &&
      (await config.context.filesystem.isDirectory(dir))
    ) {
      stubs.push({ file, target });
    }
  }

  return stubs;
}

// @debt a stub inherits its environment's `tsBuildInfoFile`, so `tsc -p` on its directory shares the environment's build info
export async function listTsconfigStubs(
  config: LoadedConfig,
  targets: readonly TsconfigTarget[],
): Promise<readonly TsconfigStub[]> {
  const byFile = new Map(targets.map((target) => [target.file, target]));

  const stubs: TsconfigStub[] = [];

  for (const target of targets) {
    for (const stub of await listTargetStubs(config, target)) {
      const other = byFile.get(stub.file);

      if (other !== undefined) {
        throw new Error(
          `The ${other.key} tsconfig lies at ${stub.file}, in a directory of the ${target.key} environment, whose files it would configure: set another path on it`,
        );
      }

      stubs.push(stub);
    }
  }

  return stubs;
}
