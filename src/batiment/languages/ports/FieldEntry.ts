import type { Declaration, WarningContext } from "#foundation/options";
import type { EntryShape } from "#nexus/extensions";

/**
 * A field added to the contract of a kind of structure member, contributed to the
 * `fields` slot of a language extension, whose owner types it in the interface
 * of its kind, such as `Batiment.RoleFields`.
 */
export interface FieldEntry extends EntryShape {
  /**
   * The key members set, which neither batiment nor another extension declares.
   */
  readonly name: string;
  /**
   * The kind of member taking the field.
   */
  readonly member: "role" | "domain";
  /**
   * Loads the field's declaration: its schema, description, default and merge,
   * resolved with the reporter its warnings go to.
   */
  load(): Promise<Declaration<unknown, unknown, WarningContext>>;
}

declare global {
  namespace Batiment {
    /**
     * The fields extensions add to the role contract, by name: what a role takes
     * as `input` and its resolved contract holds as `value`.
     */
    interface RoleFields {}

    /**
     * The fields extensions add to the domain contract, by name: what a domain
     * takes as `input` and its resolved node holds as `value`.
     */
    interface DomainFields {}
  }
}
