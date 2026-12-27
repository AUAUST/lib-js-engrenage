import { assemble, filter, flatMap, includes } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  anchorGlobs,
  createResourceIgnores,
  listLocationGlobs,
  settlePreset,
  type LoadedConfig,
} from "#project/config";
import {
  codegenTitle,
  defaultIgnores,
  prettierDefaultIgnores,
} from "#tools/prettier/constants";
import type { GlobGroup, IgnorePresets } from "#types";

async function createProjectPrettierIgnores(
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

/**
 * The presets of `.prettierignore`'s `@ignore` blocks: `defaults` with Prettier's
 * usual ignores, `project` with unformatted resources and generated files.
 */
export async function createPrettierignorePresets(
  config: LoadedConfig,
): Promise<IgnorePresets> {
  const project = await settlePreset(createProjectPrettierIgnores(config));

  return {
    defaults: () => defaultIgnores,
    project,
  };
}
