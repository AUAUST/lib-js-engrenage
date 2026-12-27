import { join, map } from "@auaust/toolkit/array";
import type { Registry } from "@auaust/nexus/extensions";

import type { ConfigResolver, Extension } from "#project/config/types";

export function checkDirectiveNames(
  registry: Registry<Extension, ConfigResolver>,
): void {
  const findings: string[] = [];

  const markers = new Map(
    map(registry.list("markers"), ({ key, owner }) => [key, owner] as const),
  );

  if (markers.has("end")) {
    findings.push(
      `${markers.get("end")?.name} owns the reserved marker name "end"`,
    );
  }

  for (const { key: name, owner } of registry.list("directives")) {
    if (name === "end") {
      findings.push(`${owner.name} owns the reserved directive name "end"`);
    }

    const markerOwner = markers.get(name);

    if (markerOwner !== undefined) {
      findings.push(
        `${owner.name} owns directive "${name}", which ${markerOwner.name} owns as a marker`,
      );
    }
  }

  if (findings.length > 0) {
    throw new Error(`Invalid extensions:\n${join(findings, "\n")}`);
  }
}
