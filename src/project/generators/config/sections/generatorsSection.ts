import { freeze, toArray } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { filesIn } from "#foundation/filesystem";
import { declareSection } from "#foundation/options";
import { generatorsSchema } from "#project/generators/config/schemas/generatorsSchema.ts";
import type { ConfigResolver } from "#project/config";
import type { ResolvedGenerator } from "#project/generators/types";

export const generatorsSection = declareSection({
  declaration: generatorsSchema,
  resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): readonly ResolvedGenerator[] {
    const { scopeDir } = config.context;

    const generators = reading.resolve({});

    return freeze(
      map(entries(generators), ([name, { command, inputs, outputs }]) => {
        return freeze({
          name,
          command,
          dir: scopeDir,
          inputs: filesIn(scopeDir, toArray(inputs)),
          outputs: filesIn(scopeDir, toArray(outputs)),
        });
      }),
    );
  },
});
