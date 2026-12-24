import { once } from "@auaust/toolkit/function";
import { freeze } from "@auaust/toolkit/object";

import { declareSection } from "#foundation/options";
import { resolveLabels } from "#metalbrain/planning";
import { githubSchema } from "#tools/github/config/schemas/githubSchema.ts";
import { resolveRegisteredRepositories } from "#tools/github/operations/resolveRegisteredRepositories.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedGithub } from "#tools/github/types";

export const githubSection = declareSection({
  declaration: githubSchema,
  async resolve(input, config: ConfigResolver): Promise<ResolvedGithub> {
    const [traits, { hasDependency }, packageJson] = await Promise.all([
      config.resolve("traits"),
      config.resolve("dependencies"),
      config.resolve("packageJson"),
    ]);

    const {
      repositories: configured,
      labels: declared,
      ...resolved
    } = githubSchema.resolve(
      input,
      {
        traits,
        hasDependency,
        repository: packageJson.optional.repository,
      },
      "github",
    );

    const repositories = once(async () => {
      const [{ optional }, { gitReader }] = await Promise.all([
        config.resolve("packageJson"),
        import("#tools/github/adapters/gitReader.ts"),
      ]);

      return resolveRegisteredRepositories({
        git: gitReader,
        root: config.context.root,
        name: optional.name,
        dependencies: optional.dependencies,
        configured,
      });
    });

    return freeze({
      ...resolved,
      labels: resolveLabels(declared),
      repositories,
      workflowsConfigured: input?.workflows !== undefined,
    });
  },
});
