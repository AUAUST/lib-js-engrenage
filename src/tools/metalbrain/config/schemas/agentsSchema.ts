import { array, boolean, nonEmpty, picklist, pipe, string } from "valibot";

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
import {
  defaultSubagentCacheTtl,
  subagentCacheTtls,
} from "#metalbrain/runtimes/constants";
import { limitSchema } from "#tools/metalbrain/config/schemas/limitSchema.ts";
import { preferredSchema } from "#tools/metalbrain/config/schemas/preferredSchema.ts";

export const agentsSchema = declareObject(
  {
    compass: declare(pipe(string(), nonEmpty()), {
      description: [
        "The project's Compass: a paragraph stating what the project does, rendered into `AGENTS.md` by the shared `compass` section.",
        "Sync reports a project whose agents lack one.",
      ],
      optional: unset(
        "none, so the `compass` section asks agents to draft one with the user",
      ),
    }),
    preferred: declare(preferredSchema, {
      description: [
        "Agents the project uses (`claude`).",
        "`engrenage sync agents` runs only when at least one is listed, and writes their files.",
      ],
      optional: { value: undefined },
    }),
    instructionFiles: declare(globsSchema, {
      description: "Globs of the agent instruction files whose `@reference` blocks sync fills.",
      optional: { value: defaultInstructionFiles },
      adjust(input) {
        return toArray(input);
      },
    }),
    snippetsDir: declare(directorySchema, {
      description: "Directory of project snippets that a non-relative `@reference` resolves to before the shared ones of engrenage.",
      optional: unset("none, so only the shared ones resolve"),
    }),
    claudeSettings: declare(boolean(), {
      description: [
        "Whether `engrenage init` creates `.claude/settings.json` (hooks, permissions and attribution) for a project that prefers Claude.",
        "`false` leaves it alone.",
      ],
      optional: unset("created by init, then kept by sync"),
    }),
    attribution: declare(boolean(), {
      description: [
        "Whether agents credit themselves in commits and pull requests.",
        "It selects the `attribution` or `no-attribution` rule file and the Claude `attribution` setting.",
      ],
      optional: unset("none, so neither is managed"),
    }),
    subagentCacheTtl: declare(picklist(subagentCacheTtls), {
      description: [
        "Prompt cache lifetime of subagent requests, written to Claude's `subagentPromptCacheTtl` setting.",
        "`1h` keeps a subagent's cache across pauses over five minutes, at a higher write cost.",
      ],
      optional: { value: defaultSubagentCacheTtl },
    }),
    outputLimit: declare(limitSchema, {
      description: [
        "Characters of a shell command's output past which the Claude PostToolUse hook asks the agent to bound its output.",
        "An output stays in context and is read again by every later call of the session.",
      ],
      optional: { value: defaultOutputLimit },
    }),
    citations: declareObject(
      {
        transient: declareList(globSchema, {
          description: [
            "Files agents clear or delete, in project-root-relative .gitignore syntax, which no lasting text may cite.",
            "A path git ignores, a file of `git.local.files` and an absolute path under the project or home directory are uncitable without being listed.",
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
    gate: declareObject(
      {
        commands: declare(array(string()), {
          description: "Shell commands the gate runs from the project root alongside its built-in checks.",
          optional: { value: [] },
        }),
        hook: declare(boolean(), {
          description: [
            "Whether `engrenage init` creates the lefthook pre-commit command that runs `engrenage gate --staged` for agent commits, and sync keeps it while `lefthook.yml` exists.",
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
    wordCaps: declareObject(
      {
        mode: declare(picklist(wordCapModes), {
          description: "`warn` reports a text over its word cap to the agent; `deny` also blocks the GitHub write it would make. The gate only ever warns.",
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
          "Word caps of prose only, checked before `gh` writes issues and comments, by the `backlog` sync check for backlog entries, and by every record write.",
          "Sections such as **Prerequisites** and **Tests** have no word cap.",
        ],
        optional: true,
      },
    ),
  },
  {
    optional: true,
  },
);
