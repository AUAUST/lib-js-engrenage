import { prettier } from "#constants";
import { hasConfigFile, type Step } from "#project/steps/index.ts";
import { presetSpecifier } from "#tools/prettier/constants.ts";

export function createPrettierStep(): Step {
  return {
    name: `${prettier}.config.ts`,
    message: "Format with Prettier?",
    async isMissing({ filesystem, readPackageJson }) {
      return (
        (await readPackageJson([prettier])) === undefined &&
        !(await hasConfigFile(filesystem, prettier))
      );
    },
    async plan({ writePackageJson, addDevDependency }) {
      await writePackageJson([prettier], presetSpecifier);

      await addDevDependency(prettier);
    },
  };
}
