import { isFunction } from "@auaust/toolkit";

import { loadLazy } from "#foundation/modules";
import type { ExtensionTakeOver, TakeOverRequest } from "#nexus/cli/types";

/**
 * Calls `engine` with `request`; when it returns a function, or a module exporting
 * one, it loaded the engine, called in turn.
 *
 * @throws {unknown} What the engine throws.
 */
export async function takeOver(
  { engine }: ExtensionTakeOver,
  request: TakeOverRequest,
): Promise<void> {
  const returned: unknown = await (isFunction(engine)
    ? engine(request)
    : engine);

  const loaded = await loadLazy<unknown>({
    load() {
      return returned;
    },
  });

  if (isFunction(loaded)) {
    await loaded(request);
  }
}
