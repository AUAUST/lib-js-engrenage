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
      description: "Most lines a module may span, test files aside, blank lines and comments excluded.",
      optional: { value: defaultLimits.fileLines },
    }),
    testFileLines: declare(pipe(number(), integer(), minValue(1)), {
      description: "Most lines a test file may span, blank lines and comments excluded.",
      optional: { value: defaultLimits.testFileLines },
    }),
    privateFunctions: declare(pipe(number(), integer(), minValue(0)), {
      description: "Most functions a module may declare at its top level without exporting them.",
      optional: { value: defaultLimits.privateFunctions },
    }),
  },
  {
    description: "Limits on the size and complexity of the project's code, which its lint rules follow.",
    optional: true,
  },
);
