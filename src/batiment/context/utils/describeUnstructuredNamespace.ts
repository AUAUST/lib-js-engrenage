import { flatMap, map } from "@auaust/toolkit/array";
import { defined, freeze, getOwn, keys, record } from "@auaust/toolkit/object";

import {
  findMetafileField,
  resolveStatement,
  type DiscoveredNamespace,
  type NamespaceInstance,
  type ResolvedNamespaceFields,
  type StructureContract,
} from "#batiment/scopes";
import type { NamespacePlacement } from "#batiment/context/types";
import type { OptionSource, StructureDiagnostic } from "#batiment/report";
import type { Directory } from "#types";

/**
 * What a top-level namespace without a structure states: its purpose, its debt and
 * the fields extensions contribute, defaulted. Each comes from its `metafiles`,
 * otherwise from its `placement`.
 */
export function describeUnstructuredNamespace({
  dir,
  placement,
  metafiles,
  contract,
  diagnostics,
}: {
  dir: Directory;
  placement: NamespacePlacement;
  metafiles: readonly DiscoveredNamespace[];
  contract: StructureContract["namespace"];
  diagnostics: StructureDiagnostic[];
}): Pick<NamespaceInstance, "purpose" | "debt" | "contributed"> {
  function state<Value>(
    field: string,
    read: (metafile: DiscoveredNamespace) => Value | undefined,
    declared:
      { readonly value: Value; readonly config: OptionSource } | undefined,
  ): Value | undefined {
    return resolveStatement({
      field,
      dir,
      stated: findMetafileField({
        metafiles,
        field,
        read,
        diagnostics,
      }),
      declared,
      diagnostics,
    });
  }

  const configured = placement.contributed ?? {};

  const names = new Set<string>([
    ...keys(configured),
    ...flatMap(metafiles, ({ contributed }) => keys(contributed)),
  ]);

  const contributed = record(
    map([...names], (name) => {
      return [
        name,
        state<unknown>(
          name,
          (metafile) => getOwn(metafile.contributed, name),
          getOwn(configured, name),
        ),
      ] as const;
    }),
  ) as Partial<ResolvedNamespaceFields>;

  return freeze({
    ...defined({
      purpose: state("purpose", ({ purpose }) => purpose, placement.purpose),
      debt: state("debt", ({ debt }) => debt, placement.debt),
    }),
    contributed: contract.complete(contributed, { path: [dir] }),
  });
}
