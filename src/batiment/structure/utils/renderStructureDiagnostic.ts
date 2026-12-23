import { renderOptionPath, type ValueOrigin } from "#foundation/options";
import type { OptionSource, StructureDiagnostic } from "#batiment/report";

function renderOrigin(origin: ValueOrigin): string {
  switch (origin.layer) {
    case "input": {
      return "input";
    }
    case "default": {
      return origin.name;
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
