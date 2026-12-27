import type { GenericSchema, InferOutput } from "valibot";

import {
  declareObject,
  renderOptionPath,
  type Declaration,
} from "@auaust/nexus/options";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze } from "@auaust/toolkit/object";

import {
  loadMemberFields,
  type FieldEntry,
  type LanguageRegistry,
} from "#batiment/languages";
import { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
import {
  validate,
  type FindingReporter,
  type OptionPlacement,
} from "#foundation/options";
import type { MemberContract } from "#batiment/scopes/apis";
import type {
  ResolvedDomainFields,
  ResolvedNamespaceFields,
  StructureContract,
} from "#batiment/scopes/types";
import type { File } from "#types";

async function loadMemberContract<Metadata extends object, Fields>({
  member,
  contributions,
  options,
  metadata,
  report,
}: {
  member: FieldEntry["member"];
  contributions: LanguageRegistry["fields"];
  options: Readonly<Record<string, Declaration<unknown, unknown, never>>>;
  metadata: Readonly<Record<string, Declaration<unknown, unknown, never>>>;
  report: FindingReporter;
}): Promise<MemberContract<Metadata, Fields>> {
  const fields = await loadMemberFields({
    member,
    contributions,
    declared: { ...options, ...metadata },
    report,
  });

  const { schema } = declareObject({ ...options, ...fields.declarations });
  const { schema: fieldsSchema } = declareObject(fields.declarations);

  function resolveSet(
    validated: GenericSchema<object>,
    values: unknown,
    placement: OptionPlacement,
  ) {
    return fields.resolveSet(
      validate(validated, values, renderOptionPath(placement.path)),
      placement,
    ) as Partial<Fields>;
  }

  // @debt contributed fields are typed by their owners' `Batiment` augmentations, which no check ties to the declarations they load
  const metadataSchema = declareObject({
    ...metadata,
    ...fields.declarations,
  }).schema as GenericSchema as GenericSchema<Metadata>;

  return freeze({
    metadataSchema,
    resolveDeclared(declared: unknown, placement: OptionPlacement) {
      return resolveSet(schema, declared, placement);
    },
    resolveFields(values: unknown, placement: OptionPlacement) {
      return resolveSet(fieldsSchema, values, placement);
    },
    resolveMetadata(content: unknown, file: File) {
      const declared = validate(metadataSchema, content, file);

      return {
        declared,
        contributed: fields.resolveSet(declared, {
          path: [],
          locate: () => file,
        }) as Partial<Fields>,
      };
    },
    complete(contributed: Partial<Fields>, placement: OptionPlacement) {
      return freeze({
        ...fields.resolveUnset(contributed, placement),
        ...contributed,
      }) as Fields;
    },
  });
}

/**
 * Loads the contracts of namespaces and domains: batiment's own options and the
 * fields among `contributions` each takes, whose findings `report` receives.
 *
 * @throws {Error} When a field takes the name of an option batiment declares.
 */
export async function loadStructureContract(
  contributions: LanguageRegistry["fields"],
  report: FindingReporter,
): Promise<StructureContract> {
  const nodes = declareStructureNodes();

  const [namespace, domain] = await awaitAll([
    loadMemberContract<
      InferOutput<typeof nodes.metadata.namespace.schema>,
      ResolvedNamespaceFields
    >({
      member: "namespace",
      contributions,
      options: nodes.namespace.entries,
      metadata: nodes.metadata.namespace.entries,
      report,
    }),
    loadMemberContract<
      InferOutput<typeof nodes.metadata.domain.schema>,
      ResolvedDomainFields
    >({
      member: "domain",
      contributions,
      options: nodes.domain.entries,
      metadata: nodes.metadata.domain.entries,
      report,
    }),
  ]);

  return freeze({ namespace, domain });
}
