import { program } from "#nexus/cli";
import { runProgram } from "#nexus/cli/operations/runProgram.ts";
import { useFailingProgram } from "#tests/helpers/useFailingProgram.ts";

import engrenage from "#bin/engrenage";

export function useEngrenageProgram() {
  const { getReporter, printed } = useFailingProgram();

  function run(...args: string[]) {
    return runProgram(program({ root: engrenage }), {
      output: getReporter().output,
      argv: ["node", "engrenage", ...args],
    });
  }

  return { run, printed };
}
