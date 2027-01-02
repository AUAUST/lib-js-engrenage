import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import type { Finding, Registry } from "@auaust/nexus/extensions";

import { listTakenFindings } from "#project/config/utils/listTakenFindings.ts";
import type { ConfigResolver, Extension } from "#project/config/types";

/**
 * @throws When a definition of one of batiment's slots and one of the slot
 * engrenage keeps beside it share a name, or a package's is malformed per `read`.
 */
export function checkDefinitions(
  registry: Registry<Extension, ConfigResolver>,
  read: readonly Finding[],
): void {
  const slots = [
    ["role", "roles", "roleDefinitions"],
    ["layout", "layouts", "layoutDefinitions"],
    ["top-level namespace", "environments", "namespacePlacements"],
  ] as const;

  const collisions = flatMap(slots, ([definition, own, stated]) => {
    const owners = new Map(
      map(registry.registered(own), ({ entry, extension }) => {
        return [entry.name, extension.name] as const;
      }),
    );

    return flatMap(registry.registered(stated), ({ entry, extension }) => {
      const owner = owners.get(entry.name);

      return owner === undefined
        ? []
        : [
            `${owner} and ${extension.name} both define the ${definition} "${entry.name}"`,
          ];
    });
  });

  const findings = [
    ...map(
      filter(listTakenFindings(registry, read), ({ severity }) => {
        return severity === "refusal";
      }),
      ({ message }) => message,
    ),
    ...collisions,
  ];

  if (findings.length > 0) {
    throw new Error(`Invalid extensions:\n${join(findings, "\n")}`);
  }
}
