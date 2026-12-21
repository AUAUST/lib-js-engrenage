import {
  commandMount,
  commandSource,
  type CommandMount,
  type CommandSource,
} from "#nexus/cli";
import { loadRunConfig } from "#tools/nexus";

async function mountContributions(): Promise<readonly CommandMount[]> {
  const { explainInactive } = await import("#project/config");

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
        return entry.load();
      },
    });
  });
}

/**
 * Declares the source of the commands registered extensions contribute to
 * the `cli.commands` slot, loading the project's config only once read: each
 * mounts under its name and aliases, loading its declaration only on a match,
 * and is unavailable while its extension is inactive, its reason naming
 * how to activate it.
 *
 * @confined
 */
export function extensionsSource(): CommandSource {
  return commandSource({ label: "extensions", commands: mountContributions });
}
