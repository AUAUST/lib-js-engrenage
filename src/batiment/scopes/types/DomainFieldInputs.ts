/**
 * What a domain takes for the fields extensions contribute, each unset by default.
 */
export type DomainFieldInputs = {
  readonly [
    Name in keyof Batiment.DomainFields
  ]?: Batiment.DomainFields[Name]["input"];
};
