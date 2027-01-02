import { isNotString } from "@auaust/toolkit";
import { filter, flatMap, map } from "@auaust/toolkit/array";
import type { Finding } from "@auaust/nexus/extensions";

import { collectLanguages, type LanguageRegistry } from "#batiment/languages";
import { typescriptExtension } from "#batiment/typescript/adapters/typescriptExtension.ts";
import { readPackageDefinitions } from "#project/config/utils/readPackageDefinitions.ts";
import type { Extension } from "#project/config/types";
import type { PackageName } from "#types";

/**
 * Lists `builtins`, then the extension each of `listed` is or stands for, with
 * the languages they add and the findings on packages' definitions.
 */
export function resolveListedExtensions(
  listed: readonly (Extension | PackageName)[],
  {
    source,
    builtins,
    packages,
  }: {
    source: string;
    builtins: readonly Extension[];
    packages: ReadonlyMap<PackageName, Extension>;
  },
): {
  readonly extensions: readonly Extension[];
  readonly languages: LanguageRegistry;
  readonly findings: readonly Finding[];
} {
  const stated = [
    ...builtins,
    ...filter(listed, (extension) => isNotString(extension)),
  ] as readonly Extension[];

  const languages = collectLanguages([
    typescriptExtension,
    ...flatMap(stated, ({ batiment }) => {
      return batiment === undefined ? [] : [batiment];
    }),
  ]);

  const read = map(listed, (extension) => {
    if (isNotString(extension)) {
      return { extension, findings: [] };
    }

    const loaded = packages.get(extension);

    if (loaded === undefined) {
      throw new Error(
        `Package "${extension}", listed in ${source}, was not loaded: load the config with loadConfig`,
      );
    }

    return readPackageDefinitions(loaded, languages);
  });

  return {
    extensions: [...builtins, ...map(read, ({ extension }) => extension)],
    languages,
    findings: flatMap(read, ({ findings }) => findings),
  };
}
