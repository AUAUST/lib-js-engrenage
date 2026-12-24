import {
  command,
  type CommandDeclaration,
  type RunFailure,
} from "@auaust/extendo";

import { createHook, hookCommand } from "#bin/metalbrain/hook";
import type { CommandHost, HookHost } from "#metalbrain/commands";

const programName = "metalbrain";

async function loadBuiltins(
  loadCommands: () => Promise<CommandHost>,
): Promise<readonly CommandDeclaration[]> {
  const [{ listBuiltins }, host] = await Promise.all([
    import("#bin/metalbrain/builtins.ts"),
    loadCommands(),
  ]);

  return listBuiltins(host);
}

/**
 * Declares metalbrain's program, whose commands and hooks each ask their host
 * only once they run.
 *
 * @effectful
 */
export function createMetalbrain({
  loadCommands,
  hooks,
}: {
  loadCommands(): Promise<CommandHost>;
  hooks: HookHost;
}): CommandDeclaration {
  return command({
    name: programName,
    description: "Run agent tooling: dispatch, planning, GitHub metadata, records and hooks.",
    subcommands: [
      createHook(hooks),
      () => {
        return loadBuiltins(loadCommands);
      },
    ],
  });
}

async function reportHookFailure(
  error: unknown,
  { args, reporter }: RunFailure,
): Promise<void> {
  const [{ toFailOpenOutput }, { dataEntry, lineEntry }] = await Promise.all([
    import("#metalbrain/claude/hooks"),
    import("@auaust/extendo/reports"),
  ]);

  const output = toFailOpenOutput([programName, ...args], error);

  reporter.log(dataEntry(output, [lineEntry(output.systemMessage)]));

  process.exitCode = undefined;
}

/**
 * Reports what ended a run of metalbrain's program: a hook's failure as output
 * letting its agent go on, any other as extendo does, with how to bypass a
 * failing issue command.
 *
 * @effectful
 */
export async function reportFailure(
  error: unknown,
  failure: RunFailure,
): Promise<void> {
  const [group, command, name] = failure.path ?? [];

  if (group === hookCommand) {
    return reportHookFailure(error, failure);
  }

  await failure.report();

  if (group !== "planning" || command !== "issue" || name === undefined) {
    return;
  }

  const { explainIssueBypass } = await import("#metalbrain/planning");

  const bypass = explainIssueBypass(name, error);

  if (bypass !== undefined) {
    failure.reporter.log(bypass);
  }
}
