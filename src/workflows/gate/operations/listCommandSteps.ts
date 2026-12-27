import { map } from "@auaust/toolkit/array";

import { runGateProcess } from "#project/gate";
import type { LoadedConfig } from "#project/config";
import type { GateStep } from "#workflows/gate/apis";

export async function listCommandSteps(
  config: LoadedConfig,
): Promise<GateStep[]> {
  const { gate } = await config.resolve("agents");

  return map(gate.commands, (command) => {
    return {
      audience: "agents",
      name: command,
      run() {
        return runGateProcess(config.context.root, "sh", ["-c", command]);
      },
    } satisfies GateStep;
  });
}
