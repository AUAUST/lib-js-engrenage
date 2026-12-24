/**
 * What a resolved namespace holds for the fields extensions contribute.
 */
export type ResolvedNamespaceFields = {
  readonly [
    Name in keyof Batiment.NamespaceFields
  ]: Batiment.NamespaceFields[Name]["value"];
};
