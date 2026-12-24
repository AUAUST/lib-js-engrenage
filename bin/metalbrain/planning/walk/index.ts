import {
  argument,
  command,
  CommandUsageError,
  option,
  type CommandDeclaration,
} from "@auaust/extendo";

import type { CommandHost } from "#metalbrain/commands";

function parsePlanDepth(value: string) {
  if (value === "all") {
    return Number.POSITIVE_INFINITY;
  }

  const depth = Number(value);

  if (!Number.isInteger(depth) || depth < 0) {
    throw new CommandUsageError("Expected a non-negative integer or `all`.");
  }

  return depth;
}

/**
 * Declares the commands checking a walked issue tree, whose actions ask
 * `host` once they run.
 */
export function createWalk(host: CommandHost): CommandDeclaration {
  return command({
    name: "walk",
    description: "Check a walked issue tree.",
    subcommands: [
      command({
        name: "check",
        description: "Report every issue of the tree from an issue down, each parent above its sub-issues, after one line per checkout read, with its state counting the checkouts' unpushed commits closing it as GitHub reads their messages, Blockers, findings, open **Planning** and **Questions**, local commits and, for each open task or problem, the Model sections its header line and **Provides** name, then each open **Planning** due, every issue ordered before it closed, then the ready set, every issue actionable in turn, and the next one, or that the walk finished, the named issue closed; exit 1 when the walk is stuck, the ready set empty with the named issue open.",
        arguments: [
          argument({
            name: "ref",
            description: "the issue, in the current or a registered repository, as any issue reference",
          }),
        ],
        options: [
          option({
            name: "depth",
            type: "string",
            placeholder: "depth",
            description: "levels of plans walked, the named issue's included: 0 or 1 holds every nested plan out of the ready set, 2 walks its direct child plans, `all` every plan below it",
            default: 1,
            parse: parsePlanDepth,
          }),
          option({
            name: "checkout",
            type: "string",
            placeholder: "checkout",
            description: "checkout whose commits up to `<ref>`, `HEAD` by default, count for its repository's issues, as `<repo>=<directory>[@<ref>]`; the current directory counts for its own repository unless a checkout names it; end with `@HEAD` when the directory holds an `@`",
            default: [],
            multiple: true,
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/walk/actions/check.ts");

          return run.bind(undefined, host);
        },
      }),
    ],
  });
}
