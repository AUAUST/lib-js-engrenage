import type { EntryShape } from "@auaust/nexus/extensions";

import type { Role } from "#batiment/roles";

/**
 * A role any extension or listed package supplies, as its contract.
 */
export type RoleDefinitionEntry = EntryShape &
  Role & {
    /**
     * The namespace kinds the role is a default of; in any other, a member
     * enables it by name, as an opt-in role.
     *
     * @default none
     */
    readonly defaultIn?: readonly string[] | undefined;
  };
