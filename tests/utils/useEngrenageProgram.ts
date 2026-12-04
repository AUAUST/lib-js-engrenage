import { program } from "#nexus/cli/index.ts";
import { runProgram } from "#nexus/cli/operations/runProgram.ts";
import { useFailingProgram } from "#tests/utils/useFailingProgram.ts";

import engrenage from "#bin/engrenage/index.ts";

export function useEngrenageProgram() {
  const { getReporter, printed } = useFailingProgram();

  function run(...args: string[]) {
    return runProgram(
      program({ root: engrenage, scenarios: getReporter().scenarios }),
      ["node", "engrenage", ...args],
    );
  }

  return { run, printed };
}
