import { resolveBinary } from "#foundation/processes/index.ts";
import { runGateProcess } from "#project/gate/operations/runGateProcess.ts";
import type { GateResult } from "#project/gate/ports/GateResult.ts";
import type { Directory } from "#types/Directory.ts";
import type { KnownPackageName } from "#types/KnownPackageName.ts";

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
