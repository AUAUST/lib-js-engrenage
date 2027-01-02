import { collectExtensions, type Finding } from "@auaust/nexus/extensions";
import { filter, map, some } from "@auaust/toolkit/array";
import { keys, record } from "@auaust/toolkit/object";

import { definitionSlots } from "#batiment/definitions/constants";
import { engrenage } from "#constants";
import type { Extension } from "#project/config/types";

import manifest from "#package.json" with { type: "json" };

const host: Extension = {
  name: "batiment/definitions",
  package: { name: engrenage, version: manifest.version },
  owns: { slots: definitionSlots },
};

/**
 * A listed package with its structure definitions as batiment's own forms read
 * them, and their findings. A slot holding one they refuse stays as stated,
 * its owner refusing it.
 */
export function readPackageDefinitions(extension: Extension): {
  readonly extension: Extension;
  readonly findings: readonly Finding[];
} {
  const { contributes = {} } = extension;

  const stated = filter(keys(definitionSlots), (slot) => {
    return contributes[slot] !== undefined;
  });

  const registry = collectExtensions<Extension>(
    [
      host,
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
    findings: filter(registry.findings, ({ severity }) => {
      return severity !== "refusal";
    }),
  };
}
