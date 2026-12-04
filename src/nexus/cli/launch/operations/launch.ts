import { constants, enableCompileCache } from "node:module";

import type { ProgramLaunch } from "#nexus/cli/launch/types/ProgramLaunch.ts";

function shareCompileCache(): void {
  const { directory, status } = enableCompileCache();

  if (
    status === constants.compileCacheStatus.ENABLED &&
    directory !== undefined
  ) {
    process.env.NODE_COMPILE_CACHE = directory;
  }
}

/**
 * Runs the program `load` resolves to on the process's arguments, as an executable
 * module's only call; `load` resolves to `undefined` once it did the process's
 * work itself, such as by importing another executable.
 *
 * @effectful
 */
export async function launch(
  load: () => Promise<ProgramLaunch | undefined>,
  {
    compileCache = true,
  }: {
    /**
     * Whether Node's module compile cache covers the program, nexus's run engine
     * and the processes the run spawns.
     */
    compileCache?: boolean;
  } = {},
): Promise<void> {
  if (compileCache) {
    shareCompileCache();
  }

  const [launched, { runProgram }] = await Promise.all([
    load(),
    import("#nexus/cli/operations/runProgram.ts"),
  ]);

  if (launched === undefined) {
    return;
  }

  const { program, ...settings } = launched;

  await runProgram(program, undefined, settings);
}
