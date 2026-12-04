import { onTestFinished } from "vitest";

import { program, type CommandDeclaration } from "#nexus/cli/index.ts";
import { executeProgram } from "#nexus/cli/operations/executeProgram.ts";
import { resolveRun } from "#nexus/cli/operations/resolveRun.ts";
import { runContext } from "#nexus/cli/operations/runContext.ts";
import { createRunScope } from "#tests/utils/createRunScope.ts";
import { createTestReporter } from "#tests/utils/createTestReporter.ts";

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

  await runContext.run(
    createRunScope(reporter, controller.signal),
    async () => {
      const resolution = await resolveRun(declared, args);

      const invocations = resolution.kind === "chain"
        ? resolution.invocations
        : [resolution];

      for (const invocation of invocations) {
        await executeProgram(declared, invocation);
      }
    },
  );

  return reporter;
}
