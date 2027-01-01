import { filter, flatMap, includes, join, map } from "@auaust/toolkit/array";

import {
  createLocationMatcher,
  listLocationGlobs,
  type LoadedConfig,
  type LocatedResource,
} from "#project/config";
import type { ReadStatement } from "#workflows/gate/types";

function describeUnknown(
  { name, owner, location }: LocatedResource,
  unknown: readonly string[],
): string {
  return `File resource "${name}" of ${owner}, located at ${join(listLocationGlobs(location), ", ")}, states in its \`readBy\` what names no gate step: ${join(unknown, ", ")}`;
}

// @debt files stated as read by agents' steps alone get no check in the hook's `--everyone` run, as every step reading them could let a fix rewrite them
/**
 * What each file resource stating the steps reading it says, a step's former
 * name read as its current one.
 *
 * @throws {Error} A resource names neither a gate step nor a configured command,
 * an inactive step being none of those.
 */
export async function resolveReadStatements(
  config: LoadedConfig,
): Promise<readonly ReadStatement[]> {
  const resources = await config.resolve("resources");

  const stating = resources.list({ readBy: true });

  if (stating.length === 0) {
    return [];
  }

  const { registry } = config.context;

  const { gate } = await config.resolve("agents");

  const contributions = await registry.contributions("gate.steps", config);

  const active = [
    ...map(contributions, ({ entry }) => entry.name),
    ...gate.commands,
  ];

  function resolveName(name: string): string | undefined {
    if (includes(gate.commands, name)) {
      return name;
    }

    const resolved = registry.resolve("gate.steps", name);

    return resolved.status === "known"
      ? resolved.contribution.entry.name
      : undefined;
  }

  const refusals = flatMap(stating, (resource) => {
    const unknown = filter(resource.readBy ?? [], (name) => {
      return resolveName(name) === undefined;
    });

    return unknown.length === 0 ? [] : [describeUnknown(resource, unknown)];
  });

  if (refusals.length > 0) {
    throw new Error(
      `${join(refusals, "\n")}\nThe active steps are ${join(active, ", ")}`,
    );
  }

  return map(stating, (resource) => {
    const { location, readBy = [] } = resource;

    const named = map(readBy, resolveName);

    const readers = filter(active, (name) => includes(named, name));

    return {
      resource,
      readers: named.length > 0 && readers.length === 0 ? undefined : readers,
      matches: createLocationMatcher(location),
    };
  });
}
