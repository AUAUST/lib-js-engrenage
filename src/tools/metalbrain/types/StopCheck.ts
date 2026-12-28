import type { HostFunctions } from "@auaust/metalbrain/config";
import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { LoadedConfig } from "#project/config";

type Guard = NonNullable<HostFunctions["checkStop"]>;

/**
 * Answers why an agent run may not stop yet, or `undefined` when it may.
 */
export interface StopCheck
  extends
    EntryShape,
    Lazy<
      (config: LoadedConfig, run: Parameters<Guard>[1]) => ReturnType<Guard>
    > {
  /**
   * Unique across the slot.
   */
  readonly name: string;
}
