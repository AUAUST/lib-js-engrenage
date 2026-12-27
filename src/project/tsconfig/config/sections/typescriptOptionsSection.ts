import { basename } from "node:path";

import type { OutputOf } from "@auaust/nexus/options";

import { tsconfigFile } from "#constants";
import { declareSection } from "#foundation/options";
import { typescriptSchema } from "#project/tsconfig/config/schemas/typescriptSchema.ts";
import type { ConfigResolver } from "#project/config";

export const typescriptOptionsSection = declareSection({
  declaration: typescriptSchema,
  resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): OutputOf<typeof typescriptSchema> {
    const { reporter } = config.context;

    const options = reading.resolve(undefined);

    const { file } = options.tsconfig.path;

    if (basename(file) !== tsconfigFile) {
      reporter.warn(
        `The base tsconfig ${file} is not named ${tsconfigFile}, the only name editors and typed lint discover`,
      );
    }

    return options;
  },
});
