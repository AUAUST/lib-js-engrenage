import type { EntryShape } from "@auaust/nexus/extensions";

import type { EffectGlobals, EffectRanks } from "#batiment/effects";
import type { EnvironmentEffects } from "#batiment/typescript";
import type { ConfigResolver } from "#project/config";
import type { ExecutionGlobals } from "#project/environments";
import type { Directory, PackageName } from "#types";

/**
 * A tool building the project's packages, contributed to the `build.tools` slot.
 */
export interface BuildTool extends EntryShape {
  /**
   * The value of the `build.tool` option that selects the tool; with the option
   * unset, the active tool the preset prefers is selected, else the only active
   * one, and several are a config error.
   */
  readonly name: string;
  /**
   * The package providing the tool.
   */
  readonly package: PackageName;
  /**
   * Output directory `build.outDir` falls back to when the base tsconfig
   * sets none.
   */
  readonly outDir?: Directory | undefined;
  /**
   * Whether the tool bundles: the bundler pass of the environments on the package
   * entries whose registration and preset state none; `false` when unset.
   */
  readonly bundled?: boolean | undefined;
  /**
   * Types appended to the default `types` of the tsconfig of each environment it
   * bundles, in the scope that selects it, keyed by that environment's host.
   */
  readonly types?:
    Readonly<Partial<Record<ExecutionGlobals, readonly string[]>>> | undefined;
  /**
   * Ranks of the globals its bundler pass replaces, keyed by member path, over
   * the host's ranks in the environments it bundles, keyed by that host.
   */
  readonly globals?:
    Readonly<Partial<Record<ExecutionGlobals, EffectGlobals>>> | undefined;
  /**
   * Ranks of the imports its bundler pass erases, keyed by glob over the
   * specifier's last segment, over every other rank in the environments
   * it bundles.
   */
  readonly imports?: EffectRanks | undefined;
  /**
   * Resolves the global calls its bundler pass replaces with static imports in
   * the environments it bundles, each listing the modules it loads.
   */
  readonly loaders?:
    | ((config: ConfigResolver) => Promise<EnvironmentEffects["loaders"]>)
    | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "build.tools": BuildTool;
    }

    interface BuildTools {}
  }
}
