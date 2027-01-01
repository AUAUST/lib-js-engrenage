import { filter, flatMap, map } from "@auaust/toolkit/array";

import { createIgnoreMatcher, readIgnorePatterns } from "#tools/git";
import { createProjectPrettierIgnores } from "#tools/prettier/operations/createProjectPrettierIgnores.ts";
import type { LoadedConfig } from "#project/config";
import type { GateSelection } from "#project/gate";
import type { Files } from "#types";

// @debt a file of a type Prettier has no parser for counts as formatted unless its resource states `formatted: false`, since only loading Prettier and its plugins tells the types
/**
 * Those of `files` that neither the project's unformatted files nor
 * `.prettierignore`, whose lines win, leave out.
 */
export async function selectFormattedFiles(
  config: LoadedConfig,
  files: Files,
): Promise<readonly GateSelection[]> {
  const unformatted = flatMap(
    await createProjectPrettierIgnores(config),
    ({ globs }) => globs,
  );

  const { prettierignore } = await config.resolve("prettier");

  const ignoreFile = await prettierignore;

  const patterns = ignoreFile === undefined
    ? []
    : await readIgnorePatterns(config.context.filesystem, ignoreFile);

  const isIgnored = createIgnoreMatcher([...unformatted, ...patterns], {
    filesOnly: true,
  });

  return map(
    filter(files, (file) => !isIgnored(file)),
    (file) => {
      return { file, reader: "formatting" };
    },
  );
}
