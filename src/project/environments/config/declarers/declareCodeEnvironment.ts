import { declareList } from "@auaust/nexus/options";

import { declareLanguages } from "#batiment/environments";
import { declareStructureOptions } from "#batiment/scopes";
import { directorySchema, globSchema } from "#foundation/options";
import type { Directories } from "#types";

export function declareCodeEnvironment(
  name: string,
  defaults: { dirs: Directories },
) {
  return {
    ...declareStructureOptions(),
    languages: declareLanguages(),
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
  };
}
