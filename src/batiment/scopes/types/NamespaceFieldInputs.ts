/**
 * What a namespace takes for the fields extensions contribute, each
 * unset by default.
 */
export type NamespaceFieldInputs = {
  readonly [
    Name in keyof Batiment.NamespaceFields
  ]?: Batiment.NamespaceFields[Name]["input"];
};
