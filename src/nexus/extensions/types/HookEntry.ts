import type { Lazy } from "#foundation/modules";
import type { EntryShape } from "#nexus/extensions/types/EntryShape.ts";

/**
 * An entry of a hook slot: the registry loads its subscriber on each emit to the
 * slot, then awaits it with the emitted payload.
 *
 * @experimental
 */
export interface HookEntry<Payload>
  extends EntryShape, Lazy<(payload: Payload) => void | Promise<void>> {}
