import { assign } from "@auaust/toolkit/object";

import {
  commandMount,
  type CommandLoader,
  type CommandMount,
} from "#nexus/cli/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

async function mountContributions(): Promise<readonly CommandMount[]> {
  const { explainInactive } = await import("#project/config/index.ts");

  const config = await loadRunConfig({ validated: false });

  const { registry } = config.context;

  return registry.registered("cli.commands").map(({ entry, extension }) => {
    return commandMount({
      name: entry.name,
      aliases: entry.aliases ?? [],
      origin: `the ${extension.name} extension`,
      async check() {
        if (await registry.isActive(extension.name, config)) {
          return;
        }

        const explanation = explainInactive(extension);

        return explanation === undefined
          ? `the ${extension.name} extension is inactive`
          : `the ${extension.name} extension is inactive, ${explanation} to activate it`;
      },
      load() {
        return Promise.resolve(entry.load());
      },
    });
  });
}

/**
 * Declares the loader of the commands registered extensions contribute to
 * the `cli.commands` slot, loading the project's config only once called:
 * each mounts under its name and aliases, loading its declaration only on a
 * match, and is unavailable while its extension is inactive, its reason naming
 * how to activate it.
 *
 * @pure
 */
export function extensionsSource(): CommandLoader {
  return assign(
    () => {
      return mountContributions();
    },
    { label: "extensions" },
  );
}
