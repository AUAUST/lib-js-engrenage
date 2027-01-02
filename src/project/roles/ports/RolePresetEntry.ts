import type { EntryShape } from "@auaust/nexus/extensions";

import type { RoleDefinitionEntry } from "#batiment/definitions";
import type { RolePreset } from "#batiment/roles";
import type { Loadable } from "#foundation/modules";
import type { Trait } from "#project/presets";

/**
 * A role preset, contributed to the `roles` slot, with the conditions making its
 * role a default of a namespace.
 */
export interface RolePresetEntry extends EntryShape {
  /**
   * The name of the role the preset creates.
   */
  readonly name: string;
  /**
   * Loads the preset.
   */
  load(): Promise<Loadable<RolePreset>>;
  // @debt holds environment kinds under the `environments` name, so a contribution written against the earlier environment-name contract still type-checks and silently stops applying; `kinds`, typed against the contributed kind names, would reject it
  /**
   * The environment kinds the role is a default role of.
   */
  readonly environments: readonly string[];
  /**
   * Traits the project must all have for the role to be a default.
   */
  readonly traits?: readonly Trait[] | undefined;
  /**
   * The languages the role serves: it is a default of a top-level namespace
   * only when an environment placed on one of its directories selects one
   * of them. Unset, any.
   */
  readonly languages?: readonly string[] | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      roles: RolePresetEntry;
      roleDefinitions: RoleDefinitionEntry;
    }
  }
}
