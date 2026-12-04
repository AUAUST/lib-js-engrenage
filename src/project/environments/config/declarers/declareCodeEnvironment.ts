import { declareLanguages } from "#batiment/environments/index.ts";
import { declareStructureOptions } from "#batiment/scopes/index.ts";
import {
  declareList,
  directorySchema,
  globSchema,
} from "#foundation/options/index.ts";
import type { Directories } from "#types/Directories.ts";

export function declareCodeEnvironment(
  name: string,
  defaults: { dirs: Directories },
) {
  return {
    ...declareStructureOptions(),
    languages: declareLanguages(
      'Registered languages the environment holds, each a name or a selection with options such as `typescript({ tsx: "solid" })`; defaults to its kind\'s `languages`.',
    ),
    dirs: declareList(directorySchema, {
      description: [
        `Directories of the ${name} environment: its files of the languages it selects (\`languages\`) are included in its tsconfig, linted with its rules and, for \`src\` and \`bin\`, published.`,
        "The environment is inactive when none holds a file Git does not ignore.",
      ],
      optional: { value: defaults.dirs },
    }),
    generated: declareList(globSchema, {
      description: [
        `Globs, inside the ${name} directories, of files produced by tools.`,
        "They are ignored by ESLint's generated-file rules and listed in the Prettier ignore file.",
      ],
      optional: { value: [] },
    }),
    discovered: declareList(globSchema, {
      description: [
        `Globs, inside the ${name} directories, of files that tools discover by path and that may export defaults.`,
        "ESLint lifts its default-export restriction for them.",
      ],
      optional: { value: [] },
    }),
  };
}
