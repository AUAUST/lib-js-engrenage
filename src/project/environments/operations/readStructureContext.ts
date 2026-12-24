import type { RoleContract } from "#batiment/roles";
import type { NodeContext } from "#batiment/scopes";
import type { WarningContext } from "#foundation/options";
import type { ConfigResolver } from "#project/config";

/**
 * Reads what an environment's `roles` and `structure` options resolve against:
 * the contracts of its members.
 */
export async function readStructureContext(
  config: ConfigResolver,
): Promise<
  NodeContext & WarningContext & { readonly roleContract: RoleContract }
> {
  return {
    roleContract: await config.resolve("roles.contract"),
    structureContract: await config.resolve("structure.contract"),
    reporter: config.context.reporter,
  };
}
