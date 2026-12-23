import type { InferInput } from "valibot";

import type { exportStylesSchema } from "#batiment/typescript/config/schemas/exportStylesSchema.ts";
import type { ResolvedRoleExports } from "#batiment/typescript/types/ResolvedRoleExports.ts";

/**
 * The `exports` of a role: what it takes, and the styles its resolved
 * contract holds.
 */
export interface RoleExports {
  readonly input: InferInput<typeof exportStylesSchema> | undefined;
  readonly value: ResolvedRoleExports;
}
