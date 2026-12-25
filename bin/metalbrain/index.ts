import {
  command,
  getRunContext,
  type CommandDeclaration,
  type RunFailure,
} from "@auaust/extendo";

import { createHook, hookCommand } from "#bin/metalbrain/hook";
import type { SourceProvider } from "#metalbrain/commands";
import type { Directory } from "#types";

const programName = "metalbrain";

/**
 * Finds each project by metalbrain's own config, else through `loadProvider`.
 */
async function loadConfigProvider(
  loadProvider: (directory: Directory) => Promise<SourceProvider>,
): Promise<SourceProvider> {
  const {
    createConfigProvider,
  } = await import("#metalbrain/commands/adapters/createConfigProvider.ts");

  return createConfigProvider({
    loadFallback: loadProvider,
    getReporter() {
      return getRunContext().reporter;
    },
  });
}

async function loadBuiltins(
  loadProvider: (directory: Directory) => Promise<SourceProvider>,
): Promise<readonly CommandDeclaration[]> {
  const [{ listBuiltins }, { createCommandHost }, provider] = await Promise.all(
    [
      import("#bin/metalbrain/builtins.ts"),
      import("#metalbrain/commands/adapters/createCommandHost.ts"),
      loadConfigProvider(loadProvider),
    ],
  );

  return listBuiltins(
    createCommandHost(provider, () => {
      return getRunContext().reporter;
    }),
  );
}

/**
 * Declares metalbrain's program, whose commands and hooks each ask `loadProvider`
 * for a project without metalbrain's own config, only once they run.
 *
 * @effectful
 */
export function createMetalbrain({
  loadProvider,
}: {
  loadProvider(directory: Directory): Promise<SourceProvider>;
}): CommandDeclaration {
  return command({
    name: programName,
    description: "Run agent tooling: dispatch, planning, GitHub metadata, records and hooks.",
    subcommands: [
      createHook({
        async loadClaude() {
          const [{ createClaudeHost }, provider] = await Promise.all([
            import("#metalbrain/commands/adapters/createClaudeHost.ts"),
            loadConfigProvider(loadProvider),
          ]);

          return createClaudeHost(provider);
        },
      }),
      () => {
        return loadBuiltins(loadProvider);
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
