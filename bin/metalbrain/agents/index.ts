import { efforts } from "#metalbrain/runtimes/constants";
import { argument, command, option } from "#nexus/cli";

import rules from "#bin/metalbrain/agents/rules";
import skills from "#bin/metalbrain/agents/skills";

export default command({
  name: "agents",
  description: "Check agent integration, dispatch agents, report their runs, hint at defects in the instructions and install shared rules and skills.",
  consider: "When checking agent integration, dispatching an agent to another checkout, or reviewing instructions or agent runs.",
  subcommands: [
    command({
      name: "check",
      description: "Check local agent integration without changing settings.",
      consider: "When hooks, settings or instructions seem not to reach agents.",
      action() {
        return import("#bin/metalbrain/agents/actions/check.ts");
      },
    }),
    command({
      name: "dispatch",
      description: "Run an agent headless in another checkout through the client the caller names, under that checkout's instructions, agents, hooks and settings, or resume one of its sessions; block until the run ends, then print the session id and the agent's final report, exiting 1 when the run failed. A headless run cannot prompt: what would prompt is denied and listed.",
      consider: "When work must run in another checkout, under that checkout's own instructions.",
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
      action() {
        return import("#bin/metalbrain/agents/actions/dispatch.ts");
      },
    }),
    command({
      name: "hints",
      description: "Render the agent instructions, then list per generated file and line each candidate example marker, parenthetical holding a list or definition, rationale clause and hedge word in their prose, with the pattern it matched: on the text the working tree changed against a base, or across every instruction with --all. Hints are for weighing, so it never fails on them.",
      consider: "After editing agent instructions, to weigh mechanical prose defects before review.",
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
      action() {
        return import("#bin/metalbrain/agents/actions/hints.ts");
      },
    }),
    rules,
    skills,
    command({
      name: "stats",
      description: "Report the recorded agent runs of a session by role and by agent, with token counts weighted into units: the current Claude session by default, else the latest recorded one.",
      consider: "When reviewing what agent runs cost, by session, role, model or outcome.",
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
      action() {
        return import("#bin/metalbrain/agents/actions/stats.ts");
      },
    }),
  ],
});
