import { collectExtensions, type Finding } from "@auaust/nexus/extensions";
import { filter, flatMap, map, some } from "@auaust/toolkit/array";
import { keys, record } from "@auaust/toolkit/object";

import { createDefinitionForms, createRoleForm } from "#batiment/definitions";
import { definitionSlots } from "#batiment/definitions/constants";
import { engrenage } from "#constants";
import type { LanguageRegistry } from "#batiment/languages";
import type { Extension } from "#project/config/types";

import manifest from "#package.json" with { type: "json" };

function createHost(roleFields: readonly string[]): Extension {
  const {
    roleDefinitions,
    layoutDefinitions,
  } = createDefinitionForms(createRoleForm(roleFields));

  return {
    name: "batiment/definitions",
    package: {
      name: engrenage,
      version: manifest.version,
    },
    owns: {
      slots: {
        ...definitionSlots,
        roleDefinitions: {
          ...definitionSlots.roleDefinitions,
          entry: roleDefinitions,
        },
        layoutDefinitions: {
          ...definitionSlots.layoutDefinitions,
          entry: layoutDefinitions,
        },
      },
    },
  };
}

/**
 * A listed package with its definitions as batiment's own forms read them, and
 * their findings; a slot holding a refused one stays as stated.
 */
export function readPackageDefinitions(
  extension: Extension,
  languages: LanguageRegistry,
): {
  readonly extension: Extension;
  readonly findings: readonly Finding[];
} {
  const { contributes = {} } = extension;

  const roleFields = flatMap(languages.fields, ({ entry }) => {
    return entry.member === "role" ? [entry.name] : [];
  });

  const stated = filter(keys(definitionSlots), (slot) => {
    return contributes[slot] !== undefined;
  });

  const registry = collectExtensions<Extension>(
    [
      createHost(roleFields),
      {
        name: extension.name,
        ...(extension.package && { package: extension.package }),
        contributes: record(map(stated, (slot) => [slot, contributes[slot]])),
      },
    ],
    {
      isActive: () => true,
      leavesOutRefused: () => true,
    },
  );

  const accepted = filter(stated, (slot) => {
    return !some(registry.findings, (finding) => {
      return (
        "place" in finding &&
        finding.place === slot &&
        finding.severity === "refusal"
      );
    });
  });

  const read = map(accepted, (slot) => {
    const { version } = definitionSlots[slot];

    const entries = map(registry.registered(slot), ({ entry, formerNames }) => {
      return formerNames === undefined ? entry : { ...entry, formerNames };
    });

    return [slot, { version, entries }] as const;
  });

  // @debt mapping the slots loses which entries each takes, so what was read is cast back
  const definitions = record(read) as Extension["contributes"];

  return {
    extension: {
      ...extension,
      contributes: { ...contributes, ...definitions },
    },
    findings: registry.findings,
  };
}
