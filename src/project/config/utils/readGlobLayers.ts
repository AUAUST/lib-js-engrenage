import { isPlainObject } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";
import { entries, getOwn, record } from "@auaust/toolkit/object";
import type { OptionSource } from "@auaust/nexus/options";

import type { InputScope, RawConfig } from "#project/config/types";
import type { Glob } from "#types";

function pickInputs(
  scopes: ReadonlyMap<string, InputScope>,
  entry: unknown,
): RawConfig {
  if (!isPlainObject(entry)) {
    return {};
  }

  return record(filter(entries(entry), ([key]) => scopes.has(key)));
}

function readGlobEntry(workspaces: unknown, glob: Glob): unknown {
  if (!isPlainObject(workspaces) || !isPlainObject(workspaces.globs)) {
    return;
  }

  return getOwn(workspaces.globs, glob);
}

/**
 * The config keys the `workspaces.globs` entry of `glob` sets, as input layers:
 * the one `raw` sets, then the one each of the root's `defaults` layers sets.
 */
export function readGlobLayers({
  raw,
  glob,
  defaults,
  scopes,
}: {
  raw: RawConfig;
  glob: Glob;
  defaults: readonly OptionSource[];
  scopes: ReadonlyMap<string, InputScope>;
}): {
  readonly configured: OptionSource;
  readonly inherited: readonly OptionSource[];
} {
  const label = `workspaces.globs "${glob}"`;

  const configured = readGlobEntry(raw.workspaces, glob);

  const inherited = map(defaults, (layer): OptionSource => {
    return {
      name: `${layer.name} for ${label}`,
      kind: "default",
      value: pickInputs(
        scopes,
        readGlobEntry(
          isPlainObject(layer.value) ? layer.value.workspaces : undefined,
          glob,
        ),
      ),
    };
  });

  return {
    configured: {
      name: label,
      kind: "default",
      value: pickInputs(scopes, configured),
    },
    inherited,
  };
}
