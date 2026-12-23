import type { ResolvedEffects } from "#batiment/effects";
import type { ImportGrants } from "#batiment/structure";
import type { ImportGraph } from "#batiment/typescript/apis";
import type { EffectHost } from "#batiment/typescript/effects";
import type { Directory, File, Glob } from "#types";

/**
 * The resolved model the rules hold files to, and what they ask the
 * project they run in.
 */
export interface LintHost extends ImportGraph {
  /**
   * Absolute path of the project root.
   */
  readonly root: Directory;
  /**
   * What each part of the structure may import beyond its layers.
   */
  readonly grants: ImportGrants;
  /**
   * The effect levels and what each global, module or package ranks as.
   */
  readonly effects: ResolvedEffects;
  /**
   * What the effect analysis asks the project.
   */
  readonly effectHost: EffectHost;
  /**
   * Whether a file matches `companion`, a path or glob relative to `root`.
   */
  hasCompanion(companion: Glob): boolean;
  /**
   * Whether `file`, relative to `root`, is a test outside the test directories.
   */
  isMisplacedTest(file: File): boolean;
}
