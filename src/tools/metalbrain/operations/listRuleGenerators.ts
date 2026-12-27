import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { looseObject, string } from "valibot";

import { filter, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { engrenage } from "#constants";
import { resolvePackageRoot } from "#foundation/data";
import { parseJson } from "#foundation/json";
import { loadLazy } from "#foundation/modules";
import { validate } from "#foundation/options";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

const manifestSchema = looseObject({ name: string() });

/**
 * The `agents.rules` generators, each with the package of its extension, none
 * for the project's own, but those of the extensions named in `except`.
 */
export async function listRuleGenerators(
  config: LoadedConfig,
  { except = [] }: { readonly except?: readonly string[] } = {},
) {
  const { registry, root } = config.context;

  const { isProjectFile } = await loadMetalbrain(root, "commands");

  const contributed = await registry.contributions("agents.rules", config);

  const contributions = filter(contributed, ({ extension }) => {
    return !includes(except, extension.name);
  });

  return awaitAll(
    map(contributions, async ({ entry, extension }) => {
      // @debt a listed extension declaring no root is taken for engrenage's, since nothing says which package registers it
      const manifest = fileURLToPath(
        new URL(
          "package.json",
          extension.root ?? resolvePackageRoot(engrenage),
        ),
      );

      const contributor = (await isProjectFile(root, manifest))
        ? undefined
        : validate(
            manifestSchema,
            parseJson(await readFile(manifest, "utf-8"), manifest),
            manifest,
          ).name;

      return {
        name: entry.name,
        package: contributor,
        async generate(directory: Directory) {
          const generate = await loadLazy(entry);

          return generate(config, directory);
        },
      };
    }),
  );
}
