import type { HostFunctions } from "@auaust/metalbrain/config";

/**
 * The host functions metalbrain's hooks ask, on every command or stop of an agent.
 */
export type HookGuards = Pick<
  HostFunctions,
  "findGateBypass" | "listBinaryTraps" | "checkStop"
>;
