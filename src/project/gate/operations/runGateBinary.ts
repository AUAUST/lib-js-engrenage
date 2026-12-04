import { resolveBinary } from "#foundation/processes";
import { runGateProcess } from "#project/gate/operations/runGateProcess.ts";
import type { GateResult } from "#project/gate/ports";
import type { Directory, KnownPackageName } from "#types";

export async function runGateBinary(
  root: Directory,
  packageName: KnownPackageName,
  args: readonly string[],
  binary: string = packageName,
): Promise<GateResult> {
  return runGateProcess(root, process.execPath, [
    await resolveBinary(root, packageName, binary),
    ...args,
  ]);
}
