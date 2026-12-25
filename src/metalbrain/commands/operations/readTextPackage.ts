import { findPackageJSON } from "node:module";
import { pathToFileURL } from "node:url";

import { looseObject, parse, string } from "valibot";

import { readShippedJson } from "#metalbrain/hooks";
import type { MetalbrainPackage } from "#metalbrain/facts";

const manifestSchema = looseObject({ name: string() });

/**
 * The package holding this module, which ships metalbrain's own texts,
 * whatever its name.
 */
export async function readTextPackage(): Promise<MetalbrainPackage> {
  const manifest = findPackageJSON(import.meta.url);

  if (manifest === undefined) {
    throw new Error(`No package.json above ${import.meta.url}`);
  }

  const { name } = parse(manifestSchema, await readShippedJson("package.json"));

  return {
    name,
    root: new URL(".", pathToFileURL(manifest)),
    // @debt true only while engrenage ships metalbrain's texts beside its own, which a config not listing it leaves unregistered; it then hides a text metalbrain forgets to register
    shipsOthers: true,
  };
}
