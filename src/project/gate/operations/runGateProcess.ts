import { createExecutable, ExecutableError } from "@auaust/extendo/executables";

import type { GateResult } from "#project/gate/ports";
import type { Directory } from "#types";

export async function runGateProcess(
  root: Directory,
  command: string,
  args: readonly string[],
): Promise<GateResult> {
  try {
    const {
      stdout,
      stderr,
    } = await createExecutable(command)(args, { cwd: root });

    return { ok: true, output: stdout + stderr };
  } catch (error) {
    if (!(error instanceof ExecutableError)) {
      throw error;
    }

    return {
      ok: false,
      output: error.reason === "unstarted"
        ? error.message
        : error.stdout + error.stderr,
    };
  }
}
