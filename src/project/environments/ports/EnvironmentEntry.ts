import type { EntryShape } from "@auaust/nexus/extensions";

import type { NamespacePlacementEntry } from "#batiment/definitions";
import type { Directories } from "#types";

/**
 * An environment, contributed to the `environments` slot: a kind of code with
 * its own directories, import rights and execution.
 */
export interface EnvironmentEntry extends EntryShape {
  /**
   * Names the environment, its import category and the config key that
   * resolves it to a `ResolvedEnvironment`; its options are read from the
   * `<name>.options` key, whose `dirs` list, and `files` globs when set, place
   * it for discovery, which decides its directories and activity, and give its
   * default environment registration.
   */
  readonly name: string;
  /**
   * Names the environment preset the default registration uses, the preset named
   * after the environment when unset.
   */
  readonly preset?: string | undefined;
  /**
   * Describes the files of the environment's top-level namespace as an import
   * category in the project map.
   */
  readonly title: string;
  /**
   * Directories the environment claims, removed from every other environment's
   * directories unless those are configured explicitly.
   */
  readonly owns?: Directories | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      environments: EnvironmentEntry;
      namespacePlacements: NamespacePlacementEntry;
    }

    interface Environments {}
  }
}
