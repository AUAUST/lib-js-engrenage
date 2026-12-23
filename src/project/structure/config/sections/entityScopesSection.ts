import {
  createProjectEntityIndex,
  type ProjectEntityIndex,
} from "#batiment/structure";
import { declareSection } from "#foundation/options";
import { indexScope } from "#project/structure/operations/indexScope.ts";
import type { ConfigResolver } from "#project/config";

// @debt a scope indexed after the section settles reads its keys untracked, as `structure.context` does: live keys it reads never mark the index's readers stale
export const entityScopesSection = declareSection({
  async resolve(_input, config: ConfigResolver): Promise<ProjectEntityIndex> {
    const context = await config.resolve("structure.context");

    const { tree } = await context.discover();

    return createProjectEntityIndex({
      root: config.context.root,
      tree,
      indexScope: (scope) => indexScope(config, scope),
    });
  },
});
