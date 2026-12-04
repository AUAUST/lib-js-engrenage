import { engrenage, tsdown, tsx, typescript } from "#constants";
import {
  createConfigModule,
  hasConfigFile,
  type Step,
} from "#project/steps/index.ts";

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
    async plan({ filesystem, addDevDependency }) {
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
    },
  };
}
