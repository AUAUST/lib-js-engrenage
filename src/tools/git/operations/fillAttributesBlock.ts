import { flatMap, includes, join as toolkitJoin } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { join, map } from "@auaust/toolkit/iterable";
import { startsWith } from "@auaust/toolkit/string";

import {
  anchorGlobs,
  listLocationGlobs,
  type DirectiveFill,
} from "#project/config";
import type { Glob, Globs } from "#types";

function addAttribute(
  attributes: Map<Glob, string[]>,
  globs: Globs,
  attribute: string,
): void {
  for (const glob of flatMap(globs, anchorGlobs)) {
    if (startsWith(glob, "!")) {
      throw new Error(`${glob}: .gitattributes patterns cannot negate`);
    }

    const existing = attributes.get(glob);

    if (existing === undefined) {
      attributes.set(glob, [attribute]);
    } else if (!includes(existing, attribute)) {
      existing.push(attribute);
    }
  }
}

/**
 * Fills the `# @attributes` block with one line per glob: `linguist-generated`
 * for generated files, `merge=union` for append-only resources and `-diff` for
 * undiffed ones, a brace glob expanded into one line per alternative.
 *
 * @throws {Error} The marker has arguments, or a glob negates.
 */
export const fillAttributesBlock: DirectiveFill = async ({ args, config }) => {
  if (args.length > 0) {
    throw new Error("Expected no arguments");
  }

  const [
    files,
    resources,
  ] = await awaitAll([config.resolve("files"), config.resolve("resources")]);

  const attributes = new Map<Glob, string[]>();

  addAttribute(attributes, files.generated, "linguist-generated");

  addAttribute(
    attributes,
    flatMap(resources.list({ appendOnly: true }), ({ location }) => {
      return listLocationGlobs(location);
    }),
    "merge=union",
  );

  addAttribute(
    attributes,
    flatMap(resources.list({ diffed: false }), ({ location }) => {
      return listLocationGlobs(location);
    }),
    "-diff",
  );

  return join(
    map(attributes, ([glob, values]) => {
      return `${glob} ${toolkitJoin(values, " ")}`;
    }),
    "\n",
  );
};
