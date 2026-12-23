/**
 * What a role takes for the fields extensions contribute, each unset by default.
 */
export type RoleFieldInputs = {
  readonly [
    Name in keyof Batiment.RoleFields
  ]?: Batiment.RoleFields[Name]["input"];
};
