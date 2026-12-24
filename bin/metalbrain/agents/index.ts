import {
  argument,
  command,
  option,
  type CommandDeclaration,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import { createRules } from "#bin/metalbrain/agents/rules";
import { createSkills } from "#bin/metalbrain/agents/skills";
import { efforts } from "#metalbrain/runtimes/constants";
import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the commands managing the agent integration, whose actions ask
 * `host` once they run.
 */
export function createAgents(host: CommandHost): CommandDeclaration {
  return command({
    name: "agents",
    description: "Check agent integration, dispatch agents, report their runs, state what each agent loads, hint at defects in the instructions and install shared rules and skills.",
    subcommands: [
      command({
        name: "check",
        description: "Check local agent integration without changing settings.",
        annotations: [
          helpNotes({
            consider: "When hooks, settings or instructions seem not to reach agents.",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/actions/check.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "dispatch",
        description: "Run an agent headless in another checkout through the client the caller names, under that checkout's instructions, agents, hooks and settings, or resume one of its sessions; block until the run ends, then print the session id and the agent's final report, exiting 1 when the run failed. A headless run cannot prompt: what would prompt is denied and listed.",
        arguments: [
          argument({
            name: "directory",
            description: "checkout to run the agent in",
          }),
        ],
        options: [
          option({
            name: "client",
            type: "string",
            placeholder: "runtime",
            description: "agent runtime whose client runs the agent, as `agents.runtimes` names it: the dispatching session's own unless the user asks for another",
            required: true,
          }),
          option({
            name: "agent",
            type: "string",
            placeholder: "name",
            description: "agent to start, as the checkout defines it",
            conflicts: ["resume"],
          }),
          option({
            name: "resume",
            type: "string",
            placeholder: "session",
            description: "session id an earlier dispatch printed",
            conflicts: ["agent"],
          }),
          option({
            name: "brief",
            type: "string",
            placeholder: "file",
            description: "file holding the brief, or the message for a resumed session",
            required: true,
          }),
          option({
            name: "effort",
            type: "string",
            placeholder: "level",
            description: "effort overriding the agent's own",
            choices: efforts,
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/actions/dispatch.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "hints",
        description: "Render the agent instructions, then list per generated file and line each candidate example marker, parenthetical holding a list or definition, rationale clause and hedge word in their prose, with the pattern it matched: on the text the working tree changed against a base, or across every instruction with --all. Hints are for weighing, so it never fails on them.",
        annotations: [
          helpNotes({
            consider: "After editing agent instructions, to weigh mechanical prose defects before review.",
          }),
        ],
        options: [
          option({
            name: "base",
            type: "string",
            placeholder: "commit",
            description: "commit to compare the working tree with",
            default: "HEAD",
            conflicts: ["all"],
          }),
          option({
            name: "all",
            type: "boolean",
            description: "hint on every line of every instruction file",
            default: false,
            conflicts: ["base"],
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/actions/hints.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "load",
        description: "State the instructions the session, or the agent or skill named, loads: the words of each section under its source and the package contributing it, by when it loads, those always read apart from those read on a condition, each text counted once in the totals. Read from the instruction files as the project sync last wrote them, for each preferred runtime stating what it loads.",
        annotations: [
          helpNotes({
            consider: "Before adding, moving or cutting instructions, to see who loads them and at what cost.",
          }),
        ],
        options: [
          option({
            name: "agent",
            type: "string",
            placeholder: "name",
            description: "agent to report instead of the session",
            conflicts: ["skill"],
          }),
          option({
            name: "skill",
            type: "string",
            placeholder: "name",
            description: "skill the session runs, reported with what the session loads at start",
            conflicts: ["agent"],
          }),
          option({
            name: "path",
            type: "string",
            placeholder: "file",
            description: "file, from the current directory, whose path rules to add",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/actions/load.ts");

          return run.bind(undefined, host);
        },
      }),
      createRules(host),
      createSkills(host),
      command({
        name: "stats",
        description: "Report the recorded agent runs of a session by role and by agent, with token counts weighted into units: the current Claude session by default, else the latest recorded one.",
        arguments: [
          argument({
            name: "session",
            description: "session id",
            optional: true,
          }),
        ],
        options: [
          option({
            name: "all",
            type: "boolean",
            description: "aggregate the runs of every session by role, model and day",
            default: false,
          }),
          option({
            name: "since",
            type: "string",
            placeholder: "date",
            description: "aggregate the runs started on or after this date by role, model and day",
          }),
          option({
            name: "outcome",
            type: "boolean",
            description: "aggregate the runs of every session, or those since --since, by hand-back outcome and by role with outcome",
            default: false,
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/agents/actions/stats.ts");

          return run.bind(undefined, host);
        },
      }),
    ],
  });
}
