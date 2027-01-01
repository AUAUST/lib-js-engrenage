import { assemble, filter, flatMap, includes } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  anchorGlobs,
  createResourceIgnores,
  listLocationGlobs,
  type LoadedConfig,
} from "#project/config";
import {
  codegenTitle,
  prettierDefaultIgnores,
} from "#tools/prettier/constants";
import type { GlobGroup } from "#types";

/**
 * The `.prettierignore` groups of the project's unformatted resources and
 * generated files.
 */
export async function createProjectPrettierIgnores(
  config: LoadedConfig,
): Promise<readonly GlobGroup[]> {
  const [
    resources,
    files,
  ] = await awaitAll([config.resolve("resources"), config.resolve("files")]);

  const generatedResources = flatMap(
    resources.list({ generated: true }),
    ({ location }) => listLocationGlobs(location),
  );

  const codegen = flatMap(
    filter(files.generated, (glob) => !includes(generatedResources, glob)),
    anchorGlobs,
  );

  return assemble(
    createResourceIgnores(resources.list({ formatted: false }), {
      covered: prettierDefaultIgnores,
    }),
    codegen.length !== 0 && [{ title: codegenTitle, globs: codegen }],
  );
}
