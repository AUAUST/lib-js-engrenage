import type { Filesystem } from "#metalbrain/files";
import type { AgentCheckFinding, HookRoots } from "#metalbrain/runtimes/types";

/**
 * Checks the settings sync writes for a runtime, whose hook commands find the
 * project through `roots`.
 */
export type RuntimeSettingsCheck = (
  filesystem: Filesystem,
  roots: HookRoots,
) => Promise<readonly Pick<AgentCheckFinding, "status" | "message">[]>;
