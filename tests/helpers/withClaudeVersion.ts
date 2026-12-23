import {
  createExecutable,
  type ExecutableAnswer,
} from "@auaust/extendo/executables";
import { fakeExecutables } from "@auaust/extendo/testing";

const inspectedVersion: ExecutableAnswer = {
  stdout: "2.1.318 (Claude Code)\n",
};

/**
 * Runs `run` with `answer` in place of the Claude Code client, every other
 * program running for real.
 */
export function withClaudeVersion<Result>(
  run: () => Promise<Result>,
  answer = inspectedVersion,
): Promise<Result> {
  return fakeExecutables(({ command, args, options }) => {
    return command === "claude"
      ? answer
      : createExecutable(command)(args, options);
  }, run);
}
