import type { Declaration } from "@auaust/nexus/options";

import type { FieldOwner } from "#batiment/languages/ports";
import type { OptionPlacement } from "#foundation/options";

/**
 * The fields extensions contribute to one kind of structure member.
 */
export interface MemberFields {
  /**
   * Each field's declaration, by name.
   */
  readonly declarations: Readonly<
    Record<string, Declaration<unknown, unknown, unknown>>
  >;
  /**
   * Resolves the fields `member` sets, which stands at `placement`.
   */
  resolveSet(
    member: object,
    placement: OptionPlacement,
  ): Readonly<Record<string, unknown>>;
  /**
   * Resolves each field `member` leaves unset to its default, which stands
   * at `placement`.
   */
  resolveUnset(
    member: object,
    placement: OptionPlacement,
  ): Readonly<Record<string, unknown>>;
  /**
   * Completes the resolved `values` of the fields on `owner`, each from
   * its own value alone.
   *
   * @throws {Error} When a field refuses its value on `owner`.
   */
  complete(
    values: object,
    owner: FieldOwner,
  ): Readonly<Record<string, unknown>>;
  /**
   * The texts stating the fields `member` holds in project maps, in contribution
   * order, without those printing nothing.
   */
  print(member: object): readonly string[];
}
