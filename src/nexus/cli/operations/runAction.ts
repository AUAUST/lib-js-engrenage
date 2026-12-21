import { isFunction } from "@auaust/toolkit";
import { get } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import { runPhases } from "#nexus/cli/constants";
import { getRunContext } from "#nexus/cli/operations/getRunContext.ts";
import type { PhaseTimer } from "#nexus/cli/apis";
import type { Resolution } from "#nexus/cli/types";

/**
 * Calls the action of the command `invocation` resolved to with its parameters;
 * when it returns a function, or a module exporting one, it loaded the action,
 * called in turn with them. A call loading nothing counts as execution.
 *
 * @throws {TypeError} When the action is, or loads a module holding, no function.
 * @throws {unknown} What the action throws.
 */
export async function runAction(
  {
    declaration: { action, name },
    parameters,
  }: Extract<Resolution, { kind: "invocation" }>,
  timer: PhaseTimer,
): Promise<void> {
  if (action === undefined) {
    throw new Error(`The ${name} command resolved without an action`);
  }

  const start = performance.now();

  let phase: string = runPhases.action;
  let run: (...parameters: unknown[]) => unknown;

  try {
    const returned: unknown = await (isFunction(action)
      ? action(...parameters)
      : action);

    const loaded = await loadLazy<unknown>({
      load() {
        return returned;
      },
    });

    if (!isFunction(loaded)) {
      if (
        isFunction(action) &&
        loaded === returned &&
        get(loaded, "default") === undefined
      ) {
        return void (phase = runPhases.execution);
      }

      throw new TypeError(
        `The action of the ${name} command loads neither a function nor a module whose default or only export is one`,
      );
    }

    run = loaded;
  } finally {
    timer.add(phase, start);
  }

  getRunContext().signal.throwIfAborted();

  await timer.timeAsync(runPhases.execution, async () => {
    await run(...parameters);
  });
}
