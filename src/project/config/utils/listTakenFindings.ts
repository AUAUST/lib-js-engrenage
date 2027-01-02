import { filter, some } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import type { Finding, Registry } from "@auaust/nexus/extensions";

import { definitionSlots } from "#batiment/definitions/constants";
import type { ConfigResolver, Extension } from "#project/config/types";

/**
 * Those of `findings` on packages' definitions whose slot the project takes
 * from the package.
 */
export function listTakenFindings(
  registry: Registry<Extension, ConfigResolver>,
  findings: readonly Finding[],
): readonly Finding[] {
  return filter(findings, (finding) => {
    return some(keys(definitionSlots), (slot) => {
      return (
        "place" in finding &&
        finding.place === slot &&
        some(registry.registered(slot), ({ extension }) => {
          return extension.name === finding.source;
        })
      );
    });
  });
}
