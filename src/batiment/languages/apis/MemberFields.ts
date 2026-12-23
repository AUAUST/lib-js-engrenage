import type { FieldOwner } from "#batiment/languages/ports";
import type { Declaration, WarningContext } from "#foundation/options";

/**
 * The fields extensions contribute to one kind of structure member.
 */
export interface MemberFields {
  /**
   * Each field's declaration, by name.
   */
  readonly declarations: Readonly<
    Record<string, Declaration<unknown, unknown, WarningContext>>
  >;
  /**
   * Resolves the fields `member` sets, which errors name `path`.
   */
  resolveSet(member: object, path: string): Readonly<Record<string, unknown>>;
  /**
   * Resolves each field `member` leaves unset to its default, which
   * errors name `path`.
   */
  resolveUnset(member: object, path: string): Readonly<Record<string, unknown>>;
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
