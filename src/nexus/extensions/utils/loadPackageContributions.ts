import {
  isArray,
  isBoolean,
  isNumber,
  isPlainObject,
  isString,
} from "@auaust/toolkit";
import { entries, getOwn } from "@auaust/toolkit/object";

import type {
  EntryShape,
  ExtensionShape,
  SlotDeclaration,
} from "#nexus/extensions/types";

function findNonData(value: unknown, path = ""): string | undefined {
  if (value == null || isString(value) || isBoolean(value) || isNumber(value)) {
    return;
  }

  if (!isArray(value) && !isPlainObject(value)) {
    return path;
  }

  for (const [key, nested] of entries(value)) {
    const found = findNonData(nested, path === "" ? key : `${path}.${key}`);

    if (found !== undefined) {
      return found;
    }
  }
}

function readEntries(
  listed: unknown,
  label: string,
  findings: string[],
): readonly EntryShape[] {
  if (!isArray(listed)) {
    findings.push(`${label} must be a list`);

    return [];
  }

  return listed.flatMap((entry: unknown, index) => {
    if (!isPlainObject(entry)) {
      findings.push(`${label} holds an entry ${index} that is no object`);

      return [];
    }

    const name = isString(entry.name) ? `"${entry.name}"` : String(index);

    const invalid = findNonData(entry);

    if (invalid !== undefined) {
      findings.push(
        `${label} holds the entry ${name} whose "${invalid}" is not plain data`,
      );

      return [];
    }

    return [entry];
  });
}

/**
 * The entries a listed package states for the slots `extensions` open to packages,
 * by slot; the slot validates them once collected.
 *
 * @throws {Error} The package offers no path a slot opens, or a payload there is
 * malformed, holds more than plain data or lists nothing a slot reads.
 */
export async function loadPackageContributions(
  name: string,
  {
    extensions,
    slotKind,
    load,
  }: {
    extensions: readonly ExtensionShape[];
    /**
     * The kind of what extensions own that declares slots.
     */
    slotKind: string;
    /**
     * Loads the package's default export at a subpath, wrapped in an object;
     * `undefined` when the package exports no file there.
     */
    load(path: string): Promise<{ readonly payload: unknown } | undefined>;
  },
): Promise<Readonly<Record<string, readonly EntryShape[]>>> {
  // @debt `ExtensionShape` types `owns` as `object`, so its slot declarations are read through a cast
  const opened = extensions.flatMap(({ owns = {} }) => {
    const slots = (
      (getOwn(owns, slotKind) ?? {}) as Readonly<
        Record<string, SlotDeclaration>
      >
    );

    return entries(slots).flatMap(([slot, declaration]) => {
      return "packages" in declaration && declaration.packages !== undefined
        ? { slot, ...declaration.packages }
        : [];
    });
  });

  const paths = [...new Set(opened.map(({ path }) => path))];

  const contributes: Record<string, readonly EntryShape[]> = {};
  const findings: string[] = [];

  let offered = false;

  for (const path of paths) {
    const loaded = await load(path);

    if (loaded === undefined) {
      continue;
    }

    offered = true;

    const { payload } = loaded;

    if (!isPlainObject(payload)) {
      findings.push(`its ./${path} export has no object as default export`);

      continue;
    }

    const read = opened.filter((source) => {
      return source.path === path && payload[source.key] !== undefined;
    });

    if (read.length === 0) {
      const keys = opened
        .filter((source) => source.path === path)
        .map(({ key }) => key);

      findings.push(`its ./${path} export holds none of: ${keys.join(", ")}`);
    }

    for (const { slot, key } of read) {
      contributes[slot] = readEntries(
        payload[key],
        `"${key}" of its ./${path} export`,
        findings,
      );
    }
  }

  if (!offered) {
    findings.push(
      `it exports none of the paths extensions read, or maps them to missing files: ${paths
        .map((path) => {
          return `./${path}`;
        })
        .join(", ")}`,
    );
  }

  if (findings.length > 0) {
    throw new Error(`Invalid package "${name}":\n${findings.join("\n")}`);
  }

  return contributes;
}
