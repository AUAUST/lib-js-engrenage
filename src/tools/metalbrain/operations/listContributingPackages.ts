import { freeze, isArray, isPlainObject, isString } from "@auaust/toolkit";
import {
  deduplicate,
  filter,
  find,
  flatMap,
  includes,
  map,
  some,
} from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";
import type { ExtensionsOption } from "@auaust/metalbrain/config";

import { engrenage } from "#constants";
import {
  listBuiltinExtensions,
  type ConfigSlots,
  type LoadedConfig,
} from "#project/config";
import {
  projectMapRule,
  structureExtension,
} from "#project/structure/constants";
import { listActiveExtensions } from "#tools/metalbrain/operations/listActiveExtensions.ts";

const slots = freeze([
  "agents.instructions",
  "agents.sites",
  "agents.logs",
] as const);

type Slot = (typeof slots)[number];

type Registry = LoadedConfig["context"]["registry"];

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
 * The names of the extensions of which `registry` left out contributions too new
 * for the installed metalbrain.
 */
function listUnreadNames(registry: Registry): readonly string[] {
  return flatMap(registry.findings, (finding) => {
    return finding.severity === "refusal" &&
      some(slots, (slot) => slot === finding.place)
      ? [finding.source]
      : [];
  });
}

/**
 * Whether the installed metalbrain reads `slot`: a choice naming one it
 * lacks fails its sync.
 */
function isRead(registry: Registry, slot: Slot): boolean {
  return registry.get("slots", slot)?.package !== undefined;
}

/**
 * The name metalbrain tells `entry` by, within its slot's name scope.
 */
function nameEntry(entry: ConfigSlots[Slot]): string {
  if ("prefix" in entry) {
    return entry.name;
  }

  return "hosts" in entry
    ? `${entry.package}/${entry.name}`
    : `${entry.kind}/${entry.name}`;
}

/**
 * Metalbrain's `extensions` for the project of `config`: engrenage, metalbrain's
 * own contributors and the packages its own `extensions` lists for instructions,
 * sites or logs, unread ones included so that what they installed stays, each
 * with the entries left out of it, inactive extensions' included, and the project
 * map where its extension is.
 *
 * @throws {Error} The config states inline an extension contributing to agents.
 */
export async function listContributingPackages(
  config: LoadedConfig,
): Promise<ExtensionsOption> {
  const { registry } = config.context;

  const builtins = new Set(map(listBuiltinExtensions(), ({ name }) => name));

  const active = await listActiveExtensions(config);

  const activeNames = new Set(map(active, ({ name }) => name));

  function packageOf(name: string): string {
    return builtins.has(name) ? engrenage : name;
  }

  const contributions = map(slots, (slot) => {
    const registered = registry.registered(slot);
    const leftOut = registry.leftOut(slot);

    const inactive = filter(registered, ({ extension: { name } }) => {
      return !activeNames.has(name);
    });

    return {
      slot,
      contributors: map([...registered, ...leftOut], ({ extension }) => {
        return extension.name;
      }),
      refused: isRead(registry, slot) ? [...leftOut, ...inactive] : [],
    };
  });

  const inlineNames = listInlineNames(await config.input("extensions"));

  const contributors = [
    ...flatMap(contributions, (contribution) => contribution.contributors),
    ...listUnreadNames(registry),
  ];

  const inline = find(contributors, (name) => includes(inlineNames, name));

  if (inline !== undefined) {
    throw new Error(
      `${config.context.configFile ?? config.context.root} states the extension "${inline}" inline with agent instructions, sites or logs, which metalbrain takes from packages alone: move them to a package exporting \`./agents\`, and list it`,
    );
  }

  const packages = deduplicate([engrenage, ...map(contributors, packageOf)]);

  const choices = map(packages, (name) => {
    const refusals = flatMap(contributions, ({ slot, refused }) => {
      const names = flatMap(refused, ({ entry, extension }) => {
        return packageOf(extension.name) === name ? [nameEntry(entry)] : [];
      });

      return names.length === 0
        ? []
        : [[slot, fromEntries(map(names, (entry) => [entry, false]))] as const];
    });

    return [
      name,
      {
        ...fromEntries(refusals),
        ...(name === engrenage &&
          !activeNames.has(structureExtension) && {
            "agents.rules": { [projectMapRule]: false },
          }),
      },
    ] as const;
  });

  return fromEntries(choices);
}
