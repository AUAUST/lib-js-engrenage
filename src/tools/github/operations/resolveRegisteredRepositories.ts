import { join } from "node:path";

import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries } from "@auaust/toolkit/object";
import { split, startsWith } from "@auaust/toolkit/string";

import { readManifestRepository } from "#tools/github/operations/readManifestRepository.ts";
import { readRepository } from "#tools/github/operations/readRepository.ts";
import type { Directory, PackageName, PackageNames } from "#types";

function splitPackageName(name: PackageName) {
  const [
    scope,
    unscoped,
  ] = startsWith(name, "@") ? split(name, "/", 2) : [undefined, name];

  return { scope, unscoped: unscoped ?? name };
}

export async function resolveRegisteredRepositories({
  root,
  name,
  dependencies,
  configured,
}: {
  root: Directory;
  name: PackageName | undefined;
  dependencies: PackageNames | undefined;
  configured: Readonly<Record<string, false | { readonly repository: string }>>;
}): Promise<ReadonlyMap<string, string>> {
  const repositories = new Map<string, string>();

  if (name !== undefined) {
    const current = await readRepository(root);

    if (current !== undefined) {
      repositories.set(splitPackageName(name).unscoped, current);
    }

    const { scope } = splitPackageName(name);

    const siblings = scope === undefined
      ? []
      : filter(dependencies ?? [], (dependency) => {
          return splitPackageName(dependency).scope === scope;
        });

    const resolved = await awaitAll(
      map(siblings, async (dependency) => {
        return [
          splitPackageName(dependency).unscoped,
          await readManifestRepository(join(root, "node_modules", dependency)),
        ] as const;
      }),
    );

    for (const [short, repository] of resolved) {
      if (repository !== undefined) {
        repositories.set(short, repository);
      }
    }
  }

  for (const [short, stated] of entries(configured)) {
    if (stated === false) {
      repositories.delete(short);
    } else {
      repositories.set(short, stated.repository);
    }
  }

  return repositories;
}
