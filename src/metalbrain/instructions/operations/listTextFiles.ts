import { readFile } from "node:fs/promises";

import { looseObject, parse, string } from "valibot";

import { listDataFiles } from "#foundation/data";
import { getTextsSubpath } from "#metalbrain/instructions/utils/getTextsSubpath.ts";

const manifestSchema = looseObject({ name: string() });

/**
 * The Markdown texts the package at `origin` exports in `directory` of its
 * texts, such as `rules`, or in the directory `within` it, each with the
 * reference naming it.
 */
export async function listTextFiles(
  origin: URL,
  directory: string,
  options?: { readonly within?: string },
) {
  const manifest = await readFile(new URL("package.json", origin), "utf-8");

  const { name } = parse(manifestSchema, JSON.parse(manifest));

  return listDataFiles(
    origin,
    `${getTextsSubpath(name)}/${directory}/*.md`,
    options,
  );
}
