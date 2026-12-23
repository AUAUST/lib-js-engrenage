import { gitReader } from "#tools/github/adapters/gitReader.ts";
import { readOriginRepository } from "#tools/github/issues/api";
import type { Step } from "#project/steps";

const field = "repository";

export function createRepositoryStep(): Step {
  return {
    name: `package.json ${field}`,
    message: "Declare the repository of `origin` in package.json?",
    async isMissing({ context, getTraits, readPackageJson }) {
      const { published } = await getTraits();

      return (
        published &&
        (await readPackageJson([field])) === undefined &&
        (await readOriginRepository(gitReader, context.root)) !== undefined
      );
    },
    async plan({ context, writePackageJson }) {
      const repository = await readOriginRepository(gitReader, context.root);

      if (repository === undefined) {
        return;
      }

      await writePackageJson([field], {
        type: "git",
        url: `git+https://github.com/${repository}.git`,
      });
    },
  };
}
