import { map } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import { literalValue } from "#batiment/typescript/effects/utils/literalValue.ts";
import type { EnvironmentEffects } from "#batiment/typescript/effects/ports";
import type {
  PendingCharge,
  SyntaxNode,
} from "#batiment/typescript/effects/types";
import type { createEffectRanker } from "#batiment/typescript/effects/utils/createEffectRanker.ts";
import type { File } from "#types";

/**
 * Charges `importer`'s own evaluation, wherever the call stands, for each module
 * a call `loaders` keys loads: the build replaces it with static imports.
 */
export function createLoadCharger({
  importer,
  loaders,
  rankLoaded,
  append,
}: {
  importer: File;
  loaders: EnvironmentEffects["loaders"];
  rankLoaded: ReturnType<typeof createEffectRanker>["rankLoaded"];
  append(runner: undefined, pending: PendingCharge): void;
}): (call: SyntaxNode, path: string) => void {
  return function chargeLoads(call, path) {
    const loader = getOwn(loaders, path);

    if (loader === undefined || call.type !== "CallExpression") {
      return;
    }

    const values = map(call.arguments, (argument) => literalValue(argument));

    for (const specifier of loader(values, importer)) {
      const loaded = rankLoaded(specifier, importer);

      if (loaded !== undefined) {
        append(undefined, {
          node: call,
          operation: "evaluate",
          binding: specifier,
          sideEffect: false,
          hint: undefined,
          ...loaded,
        });
      }
    }
  };
}
