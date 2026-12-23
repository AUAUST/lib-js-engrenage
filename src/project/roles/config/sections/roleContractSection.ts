import { loadRoleContract, type RoleContract } from "#batiment/roles";
import { declareSection } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

export const roleContractSection = declareSection({
  resolve(_input, config: ConfigResolver): Promise<RoleContract> {
    return loadRoleContract(config.context.languages.fields, {
      reporter: config.context.reporter,
    });
  },
});
