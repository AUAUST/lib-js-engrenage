import { statSync } from "node:fs";
import { posix } from "node:path";

import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { filter, flatMap, map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { rootScope } from "#batiment/scopes/constants";
import { packageJsonFile } from "#constants";
import { resolve } from "#foundation/filesystem";
import { declareSection } from "#foundation/options";
import { readSelectedLanguages } from "#project/environments";
import {
  createPackageJson,
  type PackageJson,
  type SubpathImports,
} from "#project/package";
import { createImportResolver } from "#project/structure/utils/createImportResolver.ts";
import { listModuleExtensions } from "#project/structure/utils/listModuleExtensions.ts";
import type { Alias } from "#batiment/structure";
import type { ConfigResolver } from "#project/config";
import type { ResolvedAliases, ScopeImports } from "#project/structure/types";

const sourceConditions: ReadonlySet<string> = new Set([
  "types",
  "import",
  "default",
]);

function listTargets(target: unknown): string[] {
  if (isString(target)) {
    return [target];
  }

  if (isArray(target)) {
    return flatMap(target, listTargets);
  }

  return isPlainObject(target)
    ? flatMap(entries(target), ([condition, candidate]) => {
        return sourceConditions.has(condition) ? listTargets(candidate) : [];
      })
    : [];
}

// @debt drops a key whose target is `null`, so a specifier Node blocks still resolves through a broader pattern
function listDeclaredAliases(
  imports: SubpathImports | undefined,
  generated: ResolvedAliases,
): Alias[] {
  const known = new Set(
    map([...generated.global, ...generated.src], ({ key }) => key),
  );

  return flatMap(entries(imports ?? {}), ([key, target]): Alias[] => {
    return known.has(key)
      ? []
      : map(toDeduplicated(listTargets(target)), (candidate) => {
          return {
            key,
            target: candidate,
            source: `${packageJsonFile} imports`,
          };
        });
  });
}

// @debt reads the `exports` sync last wrote rather than the map the config resolves, so lint judges an unpublished scope against a stale map until the next sync
function listExportedSubpaths(
  exports: PackageJson["exports"] | undefined,
): Readonly<Record<string, boolean>> | undefined {
  if (exports === undefined) {
    return;
  }

  const subpaths = isString(exports) || isArray(exports)
    ? []
    : filter(entries(exports), ([key]) => startsWith(key, "."));

  return subpaths.length === 0
    ? { ".": true }
    : record(
        map(subpaths, ([key, target]) => {
          return [key, target !== null] as const;
        }),
      );
}

// @debt reads a workspace's package.json outside the live packageJson key, so a renamed workspace package keeps its old name and imports in a long-lived resolver
async function readWorkspacePackageJson(
  config: ConfigResolver,
  dir: string,
): Promise<PackageJson> {
  const path = posix.join(dir, packageJsonFile);

  return createPackageJson({
    root: config.context.root,
    path,
    content: await config.context.filesystem.read(path),
  });
}

export const importResolverSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<ReturnType<typeof createImportResolver>> {
    const [scopes, rootPackageJson, languages] = await awaitAll([
      config.resolve("aliases.scopes"),
      config.resolve("packageJson"),
      readSelectedLanguages(config),
    ]);

    const { root } = config.context;

    const imports = await awaitAll(
      map(entries(scopes), async ([dir, aliases]) => {
        const packageJson = dir === rootScope
          ? rootPackageJson
          : await readWorkspacePackageJson(config, dir);

        const { name, imports: declared, exports } = packageJson.optional;

        return [
          dir,
          {
            aliases: [
              ...aliases.global,
              ...aliases.src,
              ...listDeclaredAliases(declared, aliases),
            ],
            packageName: name,
            exports: listExportedSubpaths(exports),
          } satisfies ScopeImports,
        ] as const;
      }),
    );

    return createImportResolver({
      root,
      scopes: record(imports),
      // @debt lists the module extensions of every environment, so a `.tsx` file resolves from an environment whose languages exclude tsx
      extensions: listModuleExtensions(languages),
      // @debt probes the disk rather than the project filesystem, which reads asynchronously, so a staged file no write has flushed resolves to no module
      isFile(file) {
        return (
          statSync(resolve(root, file), { throwIfNoEntry: false })?.isFile() ===
          true
        );
      },
    });
  },
});
