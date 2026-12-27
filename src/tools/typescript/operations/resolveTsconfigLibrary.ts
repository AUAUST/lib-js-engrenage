import { resolveListOption } from "@auaust/nexus/options";

import { memoizeByContext, type LoadedConfig } from "#project/config";
import { createTsconfigListWarnings } from "#tools/typescript/operations/createTsconfigListWarnings.ts";
import { resolveTsconfigExecution } from "#tools/typescript/operations/resolveTsconfigExecution.ts";
import type { TsconfigTarget } from "#project/tsconfig";

const librariesOf = memoizeByContext(() => {
  return new Map<string, Promise<readonly string[] | false>>();
});

async function computeTsconfigLibrary(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly string[] | false> {
  const { key, lib: option } = target;

  if (key === "base") {
    return false;
  }

  const execution = await resolveTsconfigExecution(config, {
    key,
    scope: target.scope,
  });

  const runtime = execution?.runtime;

  if (runtime === undefined && (option == null || option === true)) {
    return false;
  }

  const browser = execution?.globals === "browser";

  return resolveListOption(
    option,
    () => {
      const library = runtime?.kind === "baseline" ? runtime.lib : ["ESNext"];

      return browser ? [...library, "DOM", "DOM.Iterable"] : library;
    },
    await createTsconfigListWarnings(config, key, "lib"),
  );
}

export function resolveTsconfigLibrary(
  config: LoadedConfig,
  target: TsconfigTarget,
): Promise<readonly string[] | false> {
  const libraries = librariesOf(config.context);

  const known = libraries.get(target.file);

  if (known !== undefined) {
    return known;
  }

  const pending = computeTsconfigLibrary(config, target);

  libraries.set(target.file, pending);

  return pending;
}
