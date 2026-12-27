import type { EntryShape } from "@auaust/nexus/extensions";

import type { FieldCompleter } from "#batiment/languages/ports/FieldCompleter.ts";
import type { FieldPrinter } from "#batiment/languages/ports/FieldPrinter.ts";
import type { Declaration, WarningContext } from "#foundation/options";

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
  readonly member: "role" | "domain" | "namespace";
  /**
   * Loads the field's declaration: its schema, description and default, resolved
   * with the reporter its warnings go to. Config layers replace the field whole,
   * whatever merge it declares.
   */
  load(): Promise<Declaration<unknown, unknown, WarningContext>>;
  /**
   * Loads the function completing or refusing the field's value on each role;
   * unset, the declaration's value stands. Only a role field takes it.
   */
  complete?: (() => Promise<FieldCompleter>) | undefined;
  /**
   * Loads the function stating the field's value in project maps; unset, they
   * leave the field out. Only a role field takes it.
   */
  print?: (() => Promise<FieldPrinter>) | undefined;
}

declare global {
  namespace Batiment {
    /**
     * The fields extensions add to the role contract, by name: what a role takes
     * as `input` and its resolved contract holds as `value`.
     */
    interface RoleFields {}

    /**
     * Batiment's own resolved options of a role, which a contributed field
     * completes its value from.
     */
    interface RoleOptions {}

    /**
     * The fields extensions add to the domain contract, by name: what a domain
     * takes as `input` and its resolved node holds as `value`.
     */
    interface DomainFields {}

    /**
     * The fields extensions add to the namespace contract, by name: what a
     * namespace takes as `input` and its resolved node holds as `value`.
     */
    interface NamespaceFields {}
  }
}
