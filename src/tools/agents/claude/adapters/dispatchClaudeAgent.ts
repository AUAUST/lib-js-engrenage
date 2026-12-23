import {
  array,
  boolean,
  looseObject,
  optional,
  safeParse,
  string,
} from "valibot";

import {
  createExecutable,
  ExecutableError,
  type ExecutableOptions,
} from "@auaust/extendo/executables";
import { assemble } from "@auaust/toolkit/array";

import { claudeBinary } from "#metalbrain/runtimes/constants";
import type { AgentDispatch, AgentReport } from "#metalbrain/runtimes";

const resultSchema = looseObject({
  session_id: string(),
  is_error: boolean(),
  subtype: string(),
  result: optional(string()),
  errors: optional(array(string())),
  permission_denials: optional(array(looseObject({ tool_name: string() })), []),
});

function parseResult(stdout: string) {
  try {
    const parsed = safeParse(resultSchema, JSON.parse(stdout));

    return parsed.success ? parsed.output : undefined;
  } catch {
    return;
  }
}

/**
 * How the client ended: with an exit code, or by the signal that killed it.
 */
async function runClient(
  args: readonly string[],
  options: ExecutableOptions & { cwd: string },
): Promise<
  Pick<ExecutableError, "exitCode" | "stdout"> &
    Partial<Pick<ExecutableError, "signal">>
> {
  try {
    return await createExecutable(claudeBinary)(args, options);
  } catch (error) {
    if (error instanceof ExecutableError && error.reason !== "unstarted") {
      return error;
    }

    throw new Error(`Cannot run ${claudeBinary} in ${options.cwd}`, {
      cause: error,
    });
  }
}

export async function dispatchClaudeAgent({
  directory,
  run,
  brief,
  effort,
  environment,
}: AgentDispatch): Promise<AgentReport> {
  const args = assemble(
    ["--print"],
    "agent" in run ? ["--agent", run.agent] : ["--resume", run.session],
    effort !== undefined && ["--effort", effort],
    ["--output-format", "json", "--permission-prompts", "none"],
  );

  const { exitCode, signal, stdout } = await runClient(args, {
    cwd: directory,
    env: environment,
    stdio: ["pipe", "pipe", "inherit"],
    input: brief,
  });

  const result = parseResult(stdout);

  if (result === undefined) {
    throw new Error(
      `${claudeBinary} ${args.join(" ")} in ${directory} ${signal === undefined ? `exited with code ${exitCode}` : `was killed by ${signal}`} without a result`,
    );
  }

  return {
    session: result.session_id,
    report: result.result ?? result.errors?.join("\n") ?? result.subtype,
    succeeded: !result.is_error && exitCode === 0,
    denied: [
      ...new Set(
        result.permission_denials.map(({ tool_name: tool }) => {
          return tool;
        }),
      ),
    ],
  };
}
