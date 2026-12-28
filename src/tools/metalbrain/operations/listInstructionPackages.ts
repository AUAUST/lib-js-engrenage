import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import {
  deduplicate,
  filter,
  find,
  flatMap,
  includes,
  map,
} from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";
import type { ExtensionsOption } from "@auaust/metalbrain/config";

import { engrenage } from "#constants";
import { listBuiltinExtensions, type LoadedConfig } from "#project/config";
import {
  projectMapRule,
  structureExtension,
} from "#project/structure/constants";
import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";

/**
 * The names of the extensions `option`, of the `extensions` key, states inline.
 */
function listInlineNames(option: unknown): readonly string[] {
  if (isArray(option)) {
    return flatMap(option, listInlineNames);
  }

  return isPlainObject(option) && isString(option["name"])
    ? [option["name"]]
    : [];
}

/**
 * Metalbrain's `extensions` for the project of `config`: engrenage, the packages
 * its own `extensions` lists for their instructions, and by name each entry it
 * leaves out of theirs or of those of engrenage's own extensions, the inactive
 * ones' included, with the project map where its extension is.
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
    return builtins.has(name) ? engrenage : name;
  }

  const registered = registry.registered("agents.instructions");
  const leftOut = registry.leftOut("agents.instructions");

  const inlineNames = listInlineNames(await config.input("extensions"));

  const inline = find([...registered, ...leftOut], ({ extension }) => {
    return includes(inlineNames, extension.name);
  });

  if (inline !== undefined) {
    throw new Error(
      `${config.context.configFile ?? config.context.root} states the extension "${inline.extension.name}" inline with agent instructions, which metalbrain takes from packages alone: move them to a package exporting \`./agents\`, and list it`,
    );
  }

  const inactive = filter(registered, ({ extension: { name } }) => {
    return !activeNames.has(name);
  });

  const packages = deduplicate([
    engrenage,
    ...map([...registered, ...leftOut], ({ extension }) => {
      return packageOf(extension.name);
    }),
  ]);

  const choices = map(packages, (name) => {
    const refused = filter([...leftOut, ...inactive], ({ extension }) => {
      return packageOf(extension.name) === name;
    });

    return [
      name,
      {
        "agents.instructions": fromEntries(
          map(refused, ({ entry }) => {
            return [`${entry.kind}/${entry.name}`, false];
          }),
        ),
        ...(name === engrenage &&
          !activeNames.has(structureExtension) && {
            "agents.rules": { [projectMapRule]: false },
          }),
      },
    ] as const;
  });

  return fromEntries(choices);
}
