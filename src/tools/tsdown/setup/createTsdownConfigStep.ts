import { engrenage, tsdown, tsx, typescript } from "#constants";
import { createConfigModule, hasConfigFile, type Step } from "#project/steps";

export function createTsdownConfigStep(): Step {
  const file = `${tsdown}.config.ts`;

  return {
    name: file,
    message: `Create ${file}?`,
    async isMissing({ filesystem, hasDependency }) {
      return (
        (await hasDependency(tsdown)) &&
        !(await hasConfigFile(filesystem, tsdown))
      );
    },
    async plan({
      filesystem,
      addDevDependency,
      getTraits,
      readPackageJson,
      writePackageJson,
    }) {
      await filesystem.write(
        file,
        createConfigModule({
          entry: `${engrenage}/tsdown`,
          definer: "defineTsdownConfig",
          rooted: true,
        }),
      );

      await addDevDependency(tsx);

      await addDevDependency(typescript);

      const { published } = await getTraits();

      if (published && (await readPackageJson(["exports"])) === undefined) {
        await writePackageJson(["exports"], { ".": "./dist/index.mjs" });
      }
    },
  };
}
