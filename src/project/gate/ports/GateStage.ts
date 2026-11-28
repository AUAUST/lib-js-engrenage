/**
 * When a gate step runs: `generate` steps one after another first, restaging
 * the tracked files they change, then `fixes` one after another before the
 * changed files are restaged, then `checks` and `warnings` concurrently and
 * `commands` one after another.
 *
 * @experimental
 */
export type GateStage =
  | "generate"
  | "fixes"
  | "checks"
  | "commands"
  | "warnings";
