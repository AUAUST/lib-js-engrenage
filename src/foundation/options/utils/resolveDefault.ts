import type { Default } from "#foundation/options/ports/Default.ts";

/**
 * The default's fixed value, otherwise the one it computes for `context`.
 */
export function resolveDefault<Value, Context>(
  fallback: Default<Value, Context>,
  context: Context,
): Value {
  return "compute" in fallback ? fallback.compute(context) : fallback.value;
}
