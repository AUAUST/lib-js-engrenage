import { declareSection } from "#foundation/options/index.ts";
import {
  listLanguageFiles,
  readSelectedLanguages,
} from "#project/environments/index.ts";
import { listScopeConfigs } from "#project/workspaces/operations/listScopeConfigs.ts";
import { resolveWorkspaces } from "#project/workspaces/operations/resolveWorkspaces.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { ResolvedWorkspaceGroup } from "#project/workspaces/types/ResolvedWorkspaceGroup.ts";

export const workspacesSection = declareSection({
  async resolve(
    _input,
    config: ConfigResolver,
  ): Promise<readonly ResolvedWorkspaceGroup[]> {
    const { root, filesystem } = config.context;

    const [options, context, selected] = await Promise.all([
      config.resolve("workspaces.options"),
      config.resolve("structure.context"),
      readSelectedLanguages(config),
    ]);

    const modules = selected.filter((language) => language.modules === true);

    const [
      { expected },
      configs,
    ] = await Promise.all([context.discover(), listScopeConfigs(config)]);

    const names = await Promise.all(
      configs.map(async (scoped) => {
        return [scoped.context.scopeDir, await scoped.resolve("name")] as const;
      }),
    );

    return resolveWorkspaces({
      root,
      names: new Map(
        names.flatMap(([dir, name]) => {
          return name === undefined ? [] : [[dir, name] as const];
        }),
      ),
      filesystem,
      globs: options.globs,
      // @debt a workspace's globs take every registered environment's languages, not its own environments' selections, until its environments resolve in its child resolver (#745)
      typescriptFiles: listLanguageFiles(modules),
      expected,
    });
  },
});
