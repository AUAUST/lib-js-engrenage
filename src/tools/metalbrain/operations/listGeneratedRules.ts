import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { looseObject, string } from "valibot";

import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { rulesDirectory } from "#metalbrain/instructions/constants";
import { isProjectFile } from "#tools/metalbrain/operations/isProjectFile.ts";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

const manifestSchema = looseObject({ name: string() });

/**
 * The installed rule files the `agents.rules` generators own, each with the
 * package of its generator's extension, none for the project's own.
 */
export async function listGeneratedRules(
  config: LoadedConfig,
): Promise<ReadonlyMap<File, string | undefined>> {
  const { filesystem, registry, root } = config.context;

  const generated = new Map<File, string | undefined>();

  for (const { entry, extension } of await registry.contributions(
    "agents.rules",
    config,
  )) {
    // @debt a listed extension declaring no root is taken for engrenage's, since nothing says which package registers it
    const manifest = fileURLToPath(
      new URL(
        "package.json",
        extension.root ?? resolveMetalbrainPackage().root,
      ),
    );

    const contributor = (await isProjectFile(root, manifest))
      ? undefined
      : validate(
          manifestSchema,
          parseJson(await readFile(manifest, "utf-8"), manifest),
          manifest,
        ).name;

    for (const file of await filesystem.glob([
      `${rulesDirectory}/${entry.name}.md`,
      `${rulesDirectory}/${entry.name}/**/*.md`,
    ])) {
      generated.set(file, contributor);
    }
  }

  return generated;
}
