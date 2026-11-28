import type { MaybePromise } from "@auaust/toolkit/types";

import type { Loadable } from "#foundation/modules/types/Loadable";

export interface Lazy<T> {
  /**
   * Loads the value, selecting its export by name:
   * `const { name } = await import("…"); return name;`.
   */
  load(): MaybePromise<Loadable<T>>;
}
