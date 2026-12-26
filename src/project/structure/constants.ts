import { function_, looseObject, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze } from "@auaust/toolkit/object";

export const projectMapRule = "project-map";

// @debt typed as StandardSchemaV1 to pass batiment/readonly-constants, erasing the validator's output type
export const layoutEntry: StandardSchemaV1 = looseObject({
  name: string(),
  load: function_(),
});

/**
 * The instruction entries on the project structure batiment models.
 */
export const structureInstructions = freeze([
  {
    kind: "section",
    name: "project-structure",
    category: "workflow",
    default: true,
    readings: {
      "rules/structure": "condition",
    },
  },
  {
    kind: "rule",
    name: "structure",
    category: "coding-style",
    default: true,
    // @debt fixed globs name the languages engrenage tools serve, missing code in another and loading on files outside every environment; the project map's environment paths would select it exactly, which needs facts-based rule paths
    paths: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.py", "**/*.liquid"],
    readers: {
      "skills/analysis": "condition",
      "skills/consultant": "condition",
      "skills/debugging": "always",
      "skills/implement": "always",
      "skills/planning": "condition",
      "skills/reviewing": "always",
      "skills/shape": "condition",
    },
  },
] as const);
