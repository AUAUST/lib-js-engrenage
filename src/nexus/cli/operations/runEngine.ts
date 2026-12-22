import { isFunction } from "@auaust/toolkit";

import { loadLazy } from "#foundation/modules";
import type { Lazy } from "#nexus/cli/types";

/**
 * Calls `engine` with `request`; when it returns a function, or a module exporting
 * one, it loaded the engine, called in turn.
 *
 * @throws {unknown} What the engine throws.
 */
export async function runEngine<Request>(
  engine: Lazy<(request: Request) => unknown, [request: Request]>,
  request: Request,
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
