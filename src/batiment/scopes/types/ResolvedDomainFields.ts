/**
 * What a resolved domain holds for the fields extensions contribute.
 */
export type ResolvedDomainFields = {
  readonly [
    Name in keyof Batiment.DomainFields
  ]: Batiment.DomainFields[Name]["value"];
};
