import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { IgnoredFilesResolver } from "#tools/ruff/ports/IgnoredFilesResolver.ts";

/**
 * Ruff rules a tool's convention breaks on the files it governs, contributed to
 * the `ruff.ignores` slot by that tool's domain and synced into each `ruff.toml`
 * under `[lint.per-file-ignores]`, beneath the project's `ruff` key; loads the
 * resolver of those files.
 *
 * @experimental
 */
export interface PerFileIgnoreEntry
  extends EntryShape, Lazy<IgnoredFilesResolver> {
  /**
   * The convention's owner, unique across the slot.
   */
  readonly name: string;
  /**
   * Codes of the Ruff rules ignored on the resolved files.
   */
  readonly rules: readonly string[];
}

declare global {
  namespace Engrenage {
    interface Slots {
      "ruff.ignores": PerFileIgnoreEntry;
    }
  }
}
