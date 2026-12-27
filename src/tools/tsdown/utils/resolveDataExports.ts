import { map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import type { ResolvedData } from "#project/environments";
import type { PathAliases } from "#project/tsconfig";

function toSubpathPattern(subpath: string): RegExp {
  const escaped = subpath.replaceAll(/[$()+.?[\\\]^{|}]/g, (character) => {
    return `\\${character}`;
  });

  return new RegExp(`^${escaped.replace("*", ".+")}$`);
}

function toSubpath({ name }: { name: string }): string {
  if (name === "index") {
    return ".";
  }

  return `./${endsWith(name, "/index") ? name.slice(0, -"/index".length) : name}`;
}

export function resolveDataExports(
  { data }: { data: ResolvedData },
  sourceEntries: PathAliases,
): Record<string, string> {
  const dataExports: Record<string, string> = {};

  const sourceSubpaths = new Map(
    map(sourceEntries, (entry) => {
      return [toSubpath(entry), entry.path] as const;
    }),
  );

  for (const [subpath, target] of entries(data.exports)) {
    const pattern = toSubpathPattern(subpath);

    for (const [sourceSubpath, sourcePath] of sourceSubpaths) {
      if (pattern.test(sourceSubpath)) {
        throw new Error(
          `Subpath '${sourceSubpath}' is exposed by both src (${sourcePath}) and data.exports ('${subpath}': ${target})`,
        );
      }
    }

    dataExports[subpath] = startsWith(target, "./") ? target : `./${target}`;
  }

  return dataExports;
}
