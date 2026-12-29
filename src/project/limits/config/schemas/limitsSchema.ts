import { integer, minValue, number, pipe } from "valibot";

import { declare, declareObject } from "@auaust/nexus/options";

import { defaultLimits } from "#project/limits/constants";

export const limitsSchema = declareObject(
  {
    cognitiveComplexity: declare(pipe(number(), integer(), minValue(0)), {
      description: "Highest cognitive complexity a function may reach, as SonarSource defines it.",
      optional: { value: defaultLimits.cognitiveComplexity },
    }),
    functionLines: declare(pipe(number(), integer(), minValue(1)), {
      description: "Most lines a function may span, blank lines and comments excluded.",
      optional: { value: defaultLimits.functionLines },
    }),
    fileLines: declare(pipe(number(), integer(), minValue(1)), {
      description: "Most lines a module may span, blank lines and comments excluded.",
      optional: { value: defaultLimits.fileLines },
    }),
  },
  {
    description: "Limits on the size and complexity of the project's code, which its lint rules follow.",
    optional: true,
  },
);
