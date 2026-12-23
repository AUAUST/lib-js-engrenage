import type { GenericSchema } from "valibot";

import { freeze } from "@auaust/toolkit/object";

import { loadMemberFields, type LanguageRegistry } from "#batiment/languages";
import { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
import {
  declareObject,
  validate,
  type WarningContext,
} from "#foundation/options";
import type { DomainContract } from "#batiment/scopes/apis";
import type { ResolvedDomainFields } from "#batiment/scopes/types";

/**
 * Loads the domain contract: batiment's own options and the domain fields among
 * `contributions`, which resolve with `context`.
 *
 * @throws {Error} When a field takes the name of an option batiment declares.
 */
export async function loadDomainContract(
  contributions: LanguageRegistry["fields"],
  context: WarningContext,
): Promise<DomainContract> {
  const { domain, metadata } = declareStructureNodes();

  const fields = await loadMemberFields({
    member: "domain",
    contributions,
    declared: { ...domain.entries, ...metadata.domain.entries },
    context,
  });

  const { schema } = declareObject({
    ...domain.entries,
    ...fields.declarations,
  });

  // @debt contributed fields are typed by their owners' `Batiment.DomainFields` augmentations, which no check ties to the declarations they load
  const metadataSchema = declareObject({
    ...metadata.domain.entries,
    ...fields.declarations,
  }).schema as GenericSchema as DomainContract["metadataSchema"];

  return freeze({
    metadataSchema,
    resolveDeclared(declared: unknown, path: string) {
      return fields.resolveSet(validate(schema, declared, path), path);
    },
    resolveMetadata(content: unknown, path: string) {
      const declared = validate(metadataSchema, content, path);

      return {
        declared,
        contributed: fields.resolveSet(declared, path),
      };
    },
    complete(contributed: Partial<ResolvedDomainFields>, path: string) {
      return freeze({
        ...fields.resolveUnset(contributed, path),
        ...contributed,
      }) as ResolvedDomainFields;
    },
  });
}
