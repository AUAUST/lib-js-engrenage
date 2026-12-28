import { eslintFixTrap } from "#tools/metalbrain/adapters/eslintFixTrap.ts";
import type { HookGuards } from "#tools/metalbrain/types";

/**
 * The guards engrenage gives metalbrain's hooks, none loading a config but
 * `checkStop`, which asks the `agents.stopChecks` of the project it is given.
 */
export function createHookGuards(): Required<HookGuards> {
  return {
    async findGateBypass(command) {
      const {
        findHookBypass,
      } = await import("#tools/metalbrain/operations/findHookBypass.ts");

      return findHookBypass(command);
    },
    listBinaryTraps() {
      return [eslintFixTrap];
    },
    async checkStop(directory, run) {
      const {
        checkStop,
      } = await import("#tools/metalbrain/operations/checkStop.ts");

      return checkStop(directory, run);
    },
  };
}
