import type { EnvironmentEffects } from "#batiment/typescript/effects/ports/EnvironmentEffects.ts";
import type { SyntaxCompiler } from "#batiment/typescript/effects/ports/SyntaxCompiler.ts";

/**
 * What the analysis asks the project it runs in.
 */
export interface EffectHost {
  /**
   * The compiler whose program types the files.
   */
  readonly compiler: SyntaxCompiler;
  /**
   * The invocation level the doc tag `name` declares with `text`, `undefined`
   * for a tag declaring none or an invalid one.
   */
  levelOfTag(tag: { name: string; text: string }): string | undefined;
  /**
   * What running in `environment` gives its files, `undefined` naming a file
   * no environment covers.
   */
  effectsOf(environment: string | undefined): EnvironmentEffects;
}
