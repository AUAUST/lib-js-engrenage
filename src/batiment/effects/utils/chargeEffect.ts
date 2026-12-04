import { stateLevels } from "#batiment/effects/constants.ts";
import type {
  EffectCeilings,
  EffectCost,
  EffectOperation,
  EffectPosition,
  EffectTarget,
} from "#batiment/effects/types";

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
