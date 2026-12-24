import type { GenericSchema, InferOutput } from "valibot";

import { freeze } from "@auaust/toolkit/object";

import {
  loadMemberFields,
  type FieldEntry,
  type LanguageRegistry,
} from "#batiment/languages";
import { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
import {
  declareObject,
  validate,
  type DeclarationEntries,
  type WarningContext,
} from "#foundation/options";
import type { MemberContract } from "#batiment/scopes/apis";
import type {
  ResolvedDomainFields,
  ResolvedNamespaceFields,
  StructureContract,
} from "#batiment/scopes/types";

async function loadMemberContract<Metadata extends object, Fields>({
  member,
  contributions,
  options,
  metadata,
  context,
}: {
  member: FieldEntry["member"];
  contributions: LanguageRegistry["fields"];
  options: DeclarationEntries;
  metadata: DeclarationEntries;
  context: WarningContext;
}): Promise<MemberContract<Metadata, Fields>> {
  const fields = await loadMemberFields({
    member,
    contributions,
    declared: { ...options, ...metadata },
    context,
  });

  const { schema } = declareObject({ ...options, ...fields.declarations });
  const { schema: fieldsSchema } = declareObject(fields.declarations);

  function resolveSet(
    validated: GenericSchema<object>,
    values: unknown,
    path: string,
  ) {
    return fields.resolveSet(
      validate(validated, values, path),
      path,
    ) as Partial<Fields>;
  }

  // @debt contributed fields are typed by their owners' `Batiment` augmentations, which no check ties to the declarations they load
  const metadataSchema = declareObject({
    ...metadata,
    ...fields.declarations,
  }).schema as GenericSchema as GenericSchema<Metadata>;

  return freeze({
    metadataSchema,
    resolveDeclared(declared: unknown, path: string) {
      return resolveSet(schema, declared, path);
    },
    resolveFields(values: unknown, path: string) {
      return resolveSet(fieldsSchema, values, path);
    },
    resolveMetadata(content: unknown, path: string) {
      const declared = validate(metadataSchema, content, path);

      return {
        declared,
        contributed: fields.resolveSet(declared, path) as Partial<Fields>,
      };
    },
    complete(contributed: Partial<Fields>, path: string) {
      return freeze({
        ...fields.resolveUnset(contributed, path),
        ...contributed,
      }) as Fields;
    },
  });
}

/**
 * Loads the contracts of namespaces and domains: batiment's own options and the
 * fields among `contributions` each takes, which resolve with `context`.
 *
 * @throws {Error} When a field takes the name of an option batiment declares.
 */
export async function loadStructureContract(
  contributions: LanguageRegistry["fields"],
  context: WarningContext,
): Promise<StructureContract> {
  const nodes = declareStructureNodes();

  const [namespace, domain] = await Promise.all([
    loadMemberContract<
      InferOutput<typeof nodes.metadata.namespace.schema>,
      ResolvedNamespaceFields
    >({
      member: "namespace",
      contributions,
      options: nodes.namespace.entries,
      metadata: nodes.metadata.namespace.entries,
      context,
    }),
    loadMemberContract<
      InferOutput<typeof nodes.metadata.domain.schema>,
      ResolvedDomainFields
    >({
      member: "domain",
      contributions,
      options: nodes.domain.entries,
      metadata: nodes.metadata.domain.entries,
      context,
    }),
  ]);

  return freeze({ namespace, domain });
}
