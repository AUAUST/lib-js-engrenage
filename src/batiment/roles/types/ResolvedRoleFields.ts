/**
 * What a role's resolved contract holds for the fields extensions contribute.
 */
export type ResolvedRoleFields = {
  readonly [
    Name in keyof Batiment.RoleFields
  ]: Batiment.RoleFields[Name]["value"];
};
