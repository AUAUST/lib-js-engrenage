import { boolean, nonEmpty, picklist, pipe, string } from "valibot";

import { toArray } from "@auaust/toolkit/array";

import {
  declare,
  declareList,
  declareObject,
  directorySchema,
  globSchema,
  globsSchema,
  unset,
} from "#foundation/options";
import { scratchpadFile } from "#metalbrain/backlog/constants";
import {
  defaultOutputLimit,
  defaultWordCapMode,
  defaultWordCaps,
  wordCapModes,
} from "#metalbrain/facts/constants";
import { defaultInstructionFiles } from "#metalbrain/instructions/constants";
import { limitSchema } from "#metalbrain/runtimes/config/schemas/limitSchema.ts";
import { preferredSchema } from "#metalbrain/runtimes/config/schemas/preferredSchema.ts";

/**
 * Declares the options agents act on whatever their runtime, for a host to
 * compose into its config.
 */
export function declareAgentOptions({
  codeFilesDefault = "none, so each rule on code loads whatever the file",
}: {
  /**
   * The globs of code the host fills in when the project states none, in the
   * words the option's description gives them.
   */
  readonly codeFilesDefault?: string;
} = {}) {
  return {
    compass: declare(pipe(string(), nonEmpty()), {
      description: [
        "The project's Compass: a paragraph stating what the project does, rendered into `AGENTS.md` by the shared `compass` section.",
        "A project whose agents lack one is reported.",
      ],
      optional: unset(
        "none, so the `compass` section asks agents to draft one with the user",
      ),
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
    codeFiles: declare(globsSchema, {
      description: "Globs of the project's code, on whose files the rules on code load.",
      optional: unset(codeFilesDefault),
      adjust(input) {
        return toArray(input);
      },
    }),
    snippetsDir: declare(directorySchema, {
      description: "Directory of project snippets that a non-relative `@reference` resolves to before the shared ones.",
      optional: unset("none, so only the shared ones resolve"),
    }),
    attribution: declare(boolean(), {
      description: [
        "Whether agents credit themselves in commits and pull requests.",
        "It selects the `attribution` or `no-attribution` rule file and the attribution setting of each runtime having one.",
      ],
      optional: unset("none, so neither is managed"),
    }),
    outputLimit: declare(limitSchema, {
      description: [
        "Characters of a shell command's output past which a hook asks the agent to bound its output.",
        "An output stays in context and is read again by every later call of the session.",
      ],
      optional: { value: defaultOutputLimit },
    }),
    citations: declareObject(
      {
        transient: declareList(globSchema, {
          description: [
            "Files agents clear or delete, in project-root-relative .gitignore syntax, which no lasting text may cite.",
            "A path git ignores, a file kept local to its checkout and an absolute path under the project or home directory are uncitable without being listed.",
          ],
          optional: { value: [scratchpadFile] },
        }),
        lasting: declareList(globSchema, {
          description: "Paths a lasting text may cite although git ignores them, in project-root-relative .gitignore syntax: files every checkout is expected to hold under the same name, such as an environment file.",
          optional: { value: [".env"] },
        }),
      },
      {
        description: "The paths agents may cite in lasting texts (agent records, issue bodies and comments), read from other checkouts and later sessions.",
        optional: true,
      },
    ),
    wordCaps: declareObject(
      {
        mode: declare(picklist(wordCapModes), {
          description: "`warn` reports a text over its word cap to the agent; `deny` also blocks the GitHub write it would make, and nothing else.",
          optional: { value: defaultWordCapMode },
        }),
        compass: declare(limitSchema, {
          description: "Words of the **Compass** section of a plan.",
          optional: { value: defaultWordCaps.compass },
        }),
        context: declare(limitSchema, {
          description: "Words of the **Context** section of an issue.",
          optional: { value: defaultWordCaps.context },
        }),
        doneWhen: declare(limitSchema, {
          description: "Words of the **Done when** section of an issue.",
          optional: { value: defaultWordCaps.doneWhen },
        }),
        comment: declare(limitSchema, {
          description: "Words of a whole issue comment.",
          optional: { value: defaultWordCaps.comment },
        }),
        backlogEntry: declare(limitSchema, {
          description: "Words of the prose of one entry of `.ai/backlog/*.yml`, its sites and facts aside.",
          optional: { value: defaultWordCaps.backlogEntry },
        }),
        logEntry: declare(limitSchema, {
          description: "Words of one friction, discarded, pending or missing entry, written through `metalbrain friction|discarded|pending|missing add`, its facts aside.",
          optional: { value: defaultWordCaps.logEntry },
        }),
      },
      {
        description: [
          "Word caps of prose only, checked before `gh` writes issues and comments, when the backlog is checked, and by every record write.",
          "Sections such as **Prerequisites** and **Tests** have no word cap.",
        ],
        optional: true,
      },
    ),
  };
}
