import { spawnSync } from "node:child_process";

import { getExecutable } from "#tests/helpers/getExecutable.ts";

type Program = NonNullable<Parameters<typeof getExecutable>[0]>;

/**
 * Runs a program, engrenage's or the `metalbrain` one, in `cwd`, given `payload`
 * as JSON on its standard input.
 */
export function runExecutable(
  cwd: string,
  [program, ...args]: readonly [Program, ...string[]],
  payload?: object,
) {
  const {
    status,
    stdout,
    stderr,
  } = spawnSync(process.execPath, [getExecutable(program), ...args], {
    cwd,
    encoding: "utf-8",
    input: payload === undefined ? "" : JSON.stringify(payload),
  });

  return {
    status,
    stdout,
    stderr,
    output: stdout + stderr,
  };
}
