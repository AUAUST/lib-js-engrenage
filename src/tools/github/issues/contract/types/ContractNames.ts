import type { OutputOf } from "#foundation/options/index.ts";
import type { contractNamesSchema } from "#tools/github/config/schemas/contractNamesSchema.ts";

export type ContractNames = OutputOf<typeof contractNamesSchema>;
