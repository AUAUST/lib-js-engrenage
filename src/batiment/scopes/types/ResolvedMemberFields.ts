import type { ResolvedDomainFields } from "#batiment/scopes/types/ResolvedDomainFields.ts";
import type { ResolvedNamespaceFields } from "#batiment/scopes/types/ResolvedNamespaceFields.ts";

type FieldOf<Fields, Name> = Name extends keyof Fields ? Fields[Name] : never;

/**
 * What a resolved member of either kind holds for the fields extensions
 * contribute, each present only on the kinds taking it.
 */
export type ResolvedMemberFields = {
  readonly [
    Name in keyof ResolvedDomainFields | keyof ResolvedNamespaceFields
  ]?:
    | FieldOf<ResolvedDomainFields, Name>
    | FieldOf<ResolvedNamespaceFields, Name>;
};
