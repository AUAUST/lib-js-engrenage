import { posix } from "node:path";

import major from "semver/functions/major.js";
import minVersion from "semver/ranges/min-version.js";

import { filter, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { resolveDirectoryEnvironment } from "#project/environments";
import { resolveSourceEntries } from "#tools/tsdown";
import type { ConfigResolver } from "#project/config";
import type { EntriesCheck } from "#tools/github/types";
import type { PackageName } from "#types";

function toSpecifier(packageName: PackageName, entryName: string): string {
  return posix.join(packageName, entryName.replace(/(?:^|\/)index$/, ""));
}

/**
 * The check of the published entries on the minimum Node, leaving out those of
 * browser environments; `undefined` for a project that publishes none, or whose
 * `engines.node` states no minimum below its development Node.
 */
export async function resolveEntriesCheck(
  config: ConfigResolver,
): Promise<EntriesCheck | undefined> {
  const [traits, packageJson, runtime] = await awaitAll([
    config.resolve("traits"),
    config.resolve("packageJson"),
    config.resolve("runtime"),
  ]);

  const range = packageJson.optional.engines?.node;

  if (!traits.published || range === undefined) {
    return;
  }

  const minimum = minVersion(range)?.version;

  if (
    minimum === undefined ||
    minimum === "0.0.0" ||
    major(minimum) >= runtime.node
  ) {
    return;
  }

  const [exposed, tsconfig, execution] = await awaitAll([
    config.resolve("src.exports"),
    config.resolve("tsconfig"),
    config.resolve("environments.execution"),
  ]);

  const sources = await resolveSourceEntries({
    packageJson,
    root: config.context.root,
    exposed,
    tsconfig,
  });

  const environments = await awaitAll(
    map(sources, ({ path }) => {
      return resolveDirectoryEnvironment(config, posix.dirname(path));
    }),
  );

  const importable = filter(sources, (_, index) => {
    const environment = environments[index];

    return (
      environment === undefined ||
      getOwn(execution, environment)?.globals !== "browser"
    );
  });

  const entries = map(importable, ({ name }) => {
    return toSpecifier(packageJson.name, name);
  });

  return isNonEmptyArray(entries) ? { node: minimum, entries } : undefined;
}
