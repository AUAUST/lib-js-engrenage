import { map } from "@auaust/toolkit/array";

import { findInstalledPackage, type ExportLocator } from "#foundation/data";
import {
  collectExtensions,
  loadListedPackage,
  readListedExtensions,
  type ListedOption,
  type Registry,
} from "#nexus/extensions";
import type { Contributor } from "#metalbrain/instructions/types";
import type { Directory } from "#types";

/**
 * The `builtins` and the packages `listed` in the config `source` of the project
 * at `root`, holding what the config takes of each.
 *
 * @throws {Error} A listed package is missing, states no instructions or an
 * invalid one, or a choice names what does not exist.
 */
export async function collectContributors<
  Rule extends { readonly name: string },
>(
  builtins: readonly Contributor<Rule>[],
  {
    root,
    source,
    listed,
    locateExport,
  }: {
    readonly root: Directory;
    readonly source: string;
    readonly listed: ListedOption<never> | readonly ListedOption<never>[];
    readonly locateExport: ExportLocator | undefined;
  },
): Promise<Registry<Contributor<Rule>>> {
  const { extensions: names, choices } = readListedExtensions<never>(listed, {
    source,
    builtins: map(builtins, ({ name }) => name),
  });

  const packages = await Promise.all(
    names.map(async (name) => {
      return loadListedPackage(name, {
        find: (installed) => {
          return findInstalledPackage(installed, {
            root,
            source,
            locateExport,
          });
        },
        source,
        extensions: builtins,
        statement: choices.get(name)?.statement,
      });
    }),
  );

  return collectExtensions<Contributor<Rule>>([...builtins, ...packages], {
    slotKind: "slots",
    choices,
    isActive: ({ when = true }) => when,
  });
}
