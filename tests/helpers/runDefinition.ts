import { onTestFinished } from "vitest";

import { program, type CommandDeclaration } from "#nexus/cli";
import { executeProgram } from "#nexus/cli/operations/executeProgram.ts";
import { resolveRun } from "#nexus/cli/operations/resolveRun.ts";
import { withRunContext } from "#nexus/cli/operations/withRunContext.ts";
import { defaultExtensions } from "#nexus/program-extensions";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createRunScope } from "#tests/helpers/createRunScope.ts";

export async function runDefinition(
  declaration: CommandDeclaration,
  ...args: string[]
): Promise<ReturnType<typeof createTestReporter>> {
  const controller = new AbortController();
  const reporter = createTestReporter();

  onTestFinished(() => {
    controller.abort();
  });

  const declared = program({ root: declaration });

  const settings = {
    output: reporter.output,
    extensions: defaultExtensions,
  };

  await withRunContext(
    createRunScope(reporter, controller.signal),
    async () => {
      const resolution = await resolveRun(declared, args, settings);

      const invocations = resolution.kind === "chain"
        ? resolution.invocations
        : [resolution];

      for (const invocation of invocations) {
        await executeProgram(declared, invocation, settings);
      }
    },
  );

  return reporter;
}
