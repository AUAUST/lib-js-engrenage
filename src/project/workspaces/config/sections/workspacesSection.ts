import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { declareSection } from "#foundation/options";
import {
  listLanguageFiles,
  readSelectedLanguages,
} from "#project/environments";
import { readScopeNames } from "#project/workspaces/operations/readScopeNames.ts";
import { resolveWorkspaces } from "#project/workspaces/operations/resolveWorkspaces.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedWorkspaceGroup } from "#project/workspaces/types";

export const workspacesSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<readonly ResolvedWorkspaceGroup[]> {
    const { root, filesystem } = config.context;

    const [options, context, selected] = await awaitAll([
      config.resolve("workspaces.options"),
      config.resolve("structure.context"),
      readSelectedLanguages(config),
    ]);

    const modules = filter(selected, (language) => language.modules === true);

    const [
      { expected },
      names,
    ] = await awaitAll([context.discover(), readScopeNames(config)]);

    return resolveWorkspaces({
      root,
      names,
      filesystem,
      globs: options.globs,
      // @debt a workspace's globs take every registered environment's languages, not its own environments' selections, until its environments resolve in its child resolver (#745)
      typescriptFiles: listLanguageFiles(modules),
      expected,
    });
  },
});
