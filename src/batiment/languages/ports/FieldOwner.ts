/**
 * The role a contributed field completes its value on.
 */
export interface FieldOwner {
  /**
   * The name the role is registered under, prefixed by its owner's when nested.
   */
  readonly name: string;
  /**
   * The role's own options, without any contributed field.
   */
  readonly options: Batiment.RoleOptions;
}
