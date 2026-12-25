import { array, boolean, string } from "valibot";

import { toArray } from "@auaust/toolkit/array";

import {
  declare,
  declareObject,
  globsSchema,
  unset,
} from "#foundation/options";
import { declareClaudeOptions } from "#metalbrain/claude";
import { declareAgentOptions } from "#metalbrain/runtimes";
import { preferredSchema } from "#tools/metalbrain/config/schemas/preferredSchema.ts";
import { defaultInstructionFiles } from "#tools/metalbrain/constants";

export const agentsSchema = declareObject(
  {
    ...declareAgentOptions({
      codeFilesDefault: "the files of the languages the project uses",
    }),
    ...declareClaudeOptions({
      settingsDefault: "created by `engrenage init`, then kept by sync",
    }),
    preferred: declare(preferredSchema, {
      description: [
        "Agents the project uses (`claude`).",
        "Their files are written only when at least one is listed.",
      ],
      optional: { value: undefined },
    }),
    instructionFiles: declare(globsSchema, {
      description: "Globs of the agent instruction files whose `@reference` blocks are filled.",
      optional: { value: defaultInstructionFiles },
      adjust(input) {
        return toArray(input);
      },
    }),
    attribution: declare(boolean(), {
      description: [
        "Whether agents credit themselves in commits and pull requests.",
        "It selects the `attribution` or `no-attribution` rule file and the attribution setting of each runtime having one.",
      ],
      optional: unset("none, so neither is managed"),
    }),
    gate: declareObject(
      {
        commands: declare(array(string()), {
          description: "Shell commands the gate runs from the project root alongside its built-in checks.",
          optional: { value: [] },
        }),
        hook: declare(boolean(), {
          description: [
            "Whether `engrenage init` creates the lefthook pre-commit command that runs `engrenage gate --staged` for agent commits, and sync keeps it while the project has a lefthook file.",
            "`false` leaves it alone.",
          ],
          optional: unset("created by init, then kept by sync"),
        }),
      },
      {
        description: "The gate that fixes and checks the files an agent changed (`engrenage gate`).",
        optional: true,
      },
    ),
  },
  {
    optional: true,
  },
);
