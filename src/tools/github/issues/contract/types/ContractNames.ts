import type { OutputOf } from "#foundation/options";
import type { contractNamesSchema } from "#tools/github/config/schemas/contractNamesSchema.ts";

export type ContractNames = OutputOf<typeof contractNamesSchema>;
