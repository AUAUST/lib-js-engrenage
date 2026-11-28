import { registerHooks } from "node:module";

const added = new Set<string>();

let registered = false;

/**
 * Adds `conditions` to those every later module resolution of the running thread
 * matches against `exports` and `imports` targets, as `--conditions` would;
 * adding a condition twice adds it once.
 *
 * @effectful
 */
export function addImportConditions(conditions: readonly string[]): void {
  for (const condition of conditions) {
    added.add(condition);
  }

  if (registered) {
    return;
  }

  registered = true;

  registerHooks({
    resolve(specifier, context, nextResolve) {
      return nextResolve(specifier, {
        ...context,
        conditions: [...new Set([...context.conditions, ...added])],
      });
    },
  });
}
