import { assemble, join } from "@auaust/toolkit/array";

import type { ResolvedRoleExports } from "#batiment/typescript/types";

/**
 * States a role's export styles for project maps, unless it has none.
 */
export function printRoleExports({
  values,
  types,
}: ResolvedRoleExports): string | undefined {
  const styles = assemble(
    values !== undefined && [`values \`${values}\``],
    types !== undefined && [`types \`${types}\``],
  );

  return styles.length === 0 ? undefined : join(styles, ", ");
}
