import type {
  EffectOperation,
  EffectPosition,
  EffectTarget,
} from "#batiment/effects";
import type { EffectHint } from "#batiment/typescript/effects/types/EffectHint.ts";
import type { SyntaxNode } from "#batiment/typescript/effects/types/SyntaxNode.ts";

/**
 * An operation the linted code runs on a ranked target, judged by the
 * position running it.
 */
export interface EffectCharge {
  node: SyntaxNode;
  operation: EffectOperation;
  position: EffectPosition;
  target: EffectTarget;
  /**
   * How messages name the unit `target` ranks.
   */
  unit: string;
  binding: string;
  /**
   * Whether a side-effect import runs it, loading its target for its effect alone.
   */
  sideEffect: boolean;
  /**
   * At evaluation, the local function whose call runs it.
   */
  through: string | undefined;
  /**
   * At invocation, the level the effect doc tag of the function running
   * it declares.
   */
  declared: string | undefined;
  /**
   * Why lint cannot prove it; `undefined` when the code proves it.
   */
  hint: EffectHint | undefined;
}
