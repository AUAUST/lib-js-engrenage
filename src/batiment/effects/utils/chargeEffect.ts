import { stateLevels } from "#batiment/effects/constants.ts";
import type { EffectCeilings } from "#batiment/effects/types/EffectCeilings.ts";
import type { EffectCost } from "#batiment/effects/types/EffectCost.ts";
import type { EffectOperation } from "#batiment/effects/types/EffectOperation.ts";
import type { EffectPosition } from "#batiment/effects/types/EffectPosition.ts";
import type { EffectTarget } from "#batiment/effects/types/EffectTarget.ts";

function levelOf(
  operation: EffectOperation,
  target: EffectTarget,
  position: EffectPosition,
): string | undefined {
  if (!("state" in target)) {
    return operation === "evaluate" ? target.evaluation : target.invocation;
  }

  return operation === "read" || operation === "write"
    ? stateLevels[operation][target.state]?.[position]
    : undefined;
}

/**
 * What `operation` on `target` costs against the ceiling of `position`;
 * `undefined` when that position is unranked or the target's state charges
 * nothing there.
 */
export function chargeEffect({
  operation,
  target,
  position,
  ceilings,
}: {
  operation: EffectOperation;
  target: EffectTarget;
  position: EffectPosition;
  ceilings: EffectCeilings;
}): EffectCost | undefined {
  const ceiling = ceilings[position];

  if (ceiling === undefined) {
    return;
  }

  const level = levelOf(operation, target, position);

  if (level !== undefined || !("state" in target)) {
    return { level, ceiling };
  }
}
