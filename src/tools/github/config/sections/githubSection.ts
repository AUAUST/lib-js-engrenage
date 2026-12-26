import { once } from "@auaust/toolkit/function";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { githubSchema } from "#tools/github/config/schemas/githubSchema.ts";
import { resolveRegisteredRepositories } from "#tools/github/operations/resolveRegisteredRepositories.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedGithub } from "#tools/github/types";

export const githubSection = declareSection({
  declaration: githubSchema,
  async resolve(input, config: ConfigResolver): Promise<ResolvedGithub> {
    const [traits, { hasDependency }] = await Promise.all([
      config.resolve("traits"),
      config.resolve("dependencies"),
    ]);

    const { repositories: configured, ...resolved } = githubSchema.resolve(
      input,
      {
        traits,
        hasDependency,
      },
      "github",
    );

    const repositories = once(async () => {
      const { optional } = await config.resolve("packageJson");

      return resolveRegisteredRepositories({
        root: config.context.root,
        name: optional.name,
        dependencies: optional.dependencies,
        configured,
      });
    });

    return freeze({
      ...resolved,
      repositories,
      workflowsConfigured: input?.workflows !== undefined,
    });
  },
});
