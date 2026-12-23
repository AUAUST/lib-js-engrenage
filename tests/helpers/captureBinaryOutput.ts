import {
  createExecutable,
  type ExecutableCall,
} from "@auaust/extendo/executables";
import { fakeExecutables } from "@auaust/extendo/testing";

/**
 * What the programs `run` starts print, each run for real with its terminal
 * replaced by a capture.
 */
export async function captureBinaryOutput(
  run: () => Promise<unknown>,
): Promise<string> {
  let output = "";

  async function respond({
    command,
    args,
    options: { stdio: _stdio, ...options },
  }: ExecutableCall) {
    const result = await createExecutable(command)(args, {
      ...options,
      passing: "any",
    });

    output += result.stdout + result.stderr;

    return result;
  }

  await fakeExecutables(respond, run);

  return output;
}
