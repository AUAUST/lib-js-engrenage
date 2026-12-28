import { custom, object, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { freeze, isFunction } from "@auaust/toolkit";

import { instructionVersion } from "#constants";
import type { LayoutEntry } from "#project/structure/ports";

/**
 * The extension registering the project structure batiment models.
 */
export const structureExtension = "@auaust/batiment";

export const projectMapRule = "project-map";

export const layoutEntry: StandardSchemaV1<unknown, LayoutEntry> = object({
  name: string(),
  load: custom<LayoutEntry["load"]>(isFunction, "Expected a load function"),
});

/**
 * The instruction entries on the project structure batiment models.
 */
export const structureInstructions = freeze({
  version: instructionVersion,
  entries: [
    {
      kind: "section",
      name: "project-structure",
      title: "Project structure",
      description: "Read what places code before touching structure.",
      body: { text: "sections/project-structure" },
      category: "workflow",
      default: true,
    },
    {
      kind: "rule",
      name: "structure",
      title: "Project structure",
      description: "Place code in the domains, layers and roles of the project structure.",
      body: {
        text: "rules/structure",
      },
      category: "coding-style",
      default: true,
      // @debt fixed globs name the languages engrenage tools serve, missing code in another and loading on files outside every environment; the project map's environment paths would select it exactly, which needs facts-based rule paths
      paths: ["**/*.ts", "**/*.tsx", "**/*.js", "**/*.py", "**/*.liquid"],
      readers: {
        "sections/project-structure": "condition",
        "skills/analysis": "condition",
        "skills/consultant": "condition",
        "skills/debugging": "always",
        "skills/implement": "always",
        "skills/planning": "condition",
        "skills/reviewing": "always",
        "skills/shape": "condition",
      },
    },
  ],
} as const);
