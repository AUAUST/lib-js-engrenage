import { filterMap } from "@auaust/toolkit/array";

import { metalbrain } from "#constants";
import type { LoadedConfig } from "#project/config";

/**
 * The directives and line markers the extensions of `config` own beside those of
 * metalbrain's package, which it leaves to engrenage.
 */
export function listForeignDirectives({
  context: { registry },
}: LoadedConfig): string[] {
  return filterMap(
    [...registry.list("directives"), ...registry.list("markers")],
    ({ key, owner }) => {
      return owner.name === metalbrain ? undefined : key;
    },
  );
}
