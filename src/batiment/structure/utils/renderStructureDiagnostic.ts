import { renderOptionPath, type OptionOrigin } from "@auaust/nexus/options";

import type { OptionSource, StructureDiagnostic } from "#batiment/report";

function renderOrigin(origin: OptionOrigin): string {
  switch (origin.kind) {
    case "statement": {
      return "input";
    }
    case "default": {
      return origin.source;
    }
    case "declaration": {
      return "declaration";
    }
  }
}

function renderOptionSource({ path: keys, origin }: OptionSource): string {
  const path = renderOptionPath(keys);

  return origin === undefined
    ? ` (config "${path}")`
    : ` (config "${path}", ${renderOrigin(origin)})`;
}

export function renderStructureDiagnostic({
  code,
  path,
  message,
  config,
}: StructureDiagnostic): string {
  const separator = code === "missing-purpose" ? " " : "  ";

  const located = path === undefined
    ? message
    : `${path}${separator}${message}`;

  return config === undefined
    ? located
    : `${located}${renderOptionSource(config)}`;
}
