import type { EntryShape, HookEntry } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { SyncDone } from "#project/sync/ports/SyncDone.ts";
import type { SyncRun } from "#project/sync/ports/SyncRun.ts";
import type { SyncStage } from "#project/sync/ports/SyncStage.ts";

/**
 * A sync target, whose run is loaded only when the target is selected.
 *
 * @experimental
 */
export interface SyncTarget extends EntryShape, Lazy<SyncRun> {
  /**
   * Selects the target on the command line and prefixes its flags' options.
   */
  readonly name: string;
  /**
   * When the target runs. A `check` target's error is reported as a failure once
   * every target ran, while any other target's error aborts the sync.
   */
  readonly stage: SyncStage;
  /**
   * The target's boolean options, each flag name mapped to the description of
   * its `--<name>-<flag>` option; the run receives the flags given.
   */
  readonly flags?: Readonly<Record<string, string>> | undefined;
  /**
   * The files and parts the target reads; within its stage, it runs after the
   * targets producing them, and reading one a later stage produces is an error.
   */
  readonly reads?: readonly string[] | undefined;
  /**
   * The files and parts the target writes, which order the targets reading
   * them after it.
   */
  readonly produces?: readonly string[] | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "sync.targets": SyncTarget;
      "sync.done": HookEntry<SyncDone>;
    }
  }
}
