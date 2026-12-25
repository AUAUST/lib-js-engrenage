import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { deduplicate, map } from "@auaust/toolkit/array";

import { engrenage } from "#constants";
import { planningFeature } from "#metalbrain/commands/constants";
import { listBuiltinExtensions, type LoadedConfig } from "#project/config";
import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";
import type { ExtensionsOption } from "#metalbrain/config";

/**
 * The names of the extensions `option`, of the `extensions` key, states inline.
 */
function listInlineNames(option: unknown): readonly string[] {
  if (isArray(option)) {
    return option.flatMap(listInlineNames);
  }

  return isPlainObject(option) && isString(option["name"])
    ? [option["name"]]
    : [];
}

/**
 * Metalbrain's `extensions` for the project of `config`: engrenage, the packages
 * its own `extensions` lists for their instructions, and by name each entry it
 * leaves out of theirs, of planning's or of those of engrenage's own extensions,
 * the inactive ones' included.
 *
 * @throws {Error} The config states inline an extension contributing instructions.
 */
export async function listInstructionPackages(
  config: LoadedConfig,
): Promise<ExtensionsOption> {
  const { registry } = config.context;

  const builtins = new Set(map(listBuiltinExtensions(), ({ name }) => name));

  const active = await listActiveExtensions(config);

  const activeNames = new Set(map(active, ({ name }) => name));

  function packageOf(name: string): string {
    return builtins.has(name) && name !== planningFeature ? engrenage : name;
  }

  const registered = registry.registered("agents.instructions");
  const leftOut = registry.leftOut("agents.instructions");

  const inlineNames = listInlineNames(await config.input("extensions"));

  const inline = [...registered, ...leftOut].find(({ extension }) => {
    return inlineNames.includes(extension.name);
  });

  if (inline !== undefined) {
    throw new Error(
      `${config.context.configFile ?? config.context.root} states the extension "${inline.extension.name}" inline with agent instructions, which metalbrain takes from packages alone: move them to a package exporting \`./agents\`, and list it`,
    );
  }

  const inactive = registered.filter(({ extension: { name } }) => {
    return name !== planningFeature && !activeNames.has(name);
  });

  const packages = deduplicate([
    engrenage,
    ...map([...registered, ...leftOut], ({ extension }) => {
      return packageOf(extension.name);
    }),
  ]);

  const leftOutRules = registry
    .leftOut("agents.rules")
    .filter(({ extension }) => extension.name === planningFeature);

  const choices = map(packages, (name) => {
    const refused = [...leftOut, ...inactive].filter(({ extension }) => {
      return packageOf(extension.name) === name;
    });

    return [
      name,
      {
        "agents.instructions": Object.fromEntries(
          map(refused, ({ entry }) => {
            return [`${entry.kind}/${entry.name}`, false];
          }),
        ),
        ...(name === planningFeature && {
          "agents.rules": Object.fromEntries(
            map(leftOutRules, ({ entry }) => [entry.name, false]),
          ),
        }),
      },
    ] as const;
  });

  return Object.fromEntries(choices);
}
