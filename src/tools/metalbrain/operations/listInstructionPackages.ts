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

const slot = "agents.instructions";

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
 * The names of the extensions of which `registry` left out instructions too new
 * for the installed metalbrain.
 */
function listUnreadNames(
  registry: LoadedConfig["context"]["registry"],
): readonly string[] {
  return flatMap(registry.findings, (finding) => {
    return finding.severity === "refusal" && finding.place === slot
      ? [finding.source]
      : [];
  });
}

/**
 * Metalbrain's `extensions` for the project of `config`: engrenage and the
 * packages its own `extensions` lists for instructions, unread ones included so
 * that what they installed stays, each with the entries left out of it, inactive
 * extensions' included, and the project map where its extension is.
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

  const registered = registry.registered(slot);
  const leftOut = registry.leftOut(slot);

  const inlineNames = listInlineNames(await config.input("extensions"));

  const contributors = [
    ...map([...registered, ...leftOut], ({ extension }) => extension.name),
    ...listUnreadNames(registry),
  ];

  const inline = find(contributors, (name) => includes(inlineNames, name));

  if (inline !== undefined) {
    throw new Error(
      `${config.context.configFile ?? config.context.root} states the extension "${inline}" inline with agent instructions, which metalbrain takes from packages alone: move them to a package exporting \`./agents\`, and list it`,
    );
  }

  const inactive = filter(registered, ({ extension: { name } }) => {
    return !activeNames.has(name);
  });

  const packages = deduplicate([engrenage, ...map(contributors, packageOf)]);

  const choices = map(packages, (name) => {
    const refused = filter([...leftOut, ...inactive], ({ extension }) => {
      return packageOf(extension.name) === name;
    });

    return [
      name,
      {
        [slot]: fromEntries(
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
