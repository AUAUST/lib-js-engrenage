import { assemble, map, sort } from "@auaust/toolkit/array";

import type { TypeSource } from "#scripts/codegen/types";
import type { Directory } from "#types";

export function findConfigTypeImports(
  declarations: string,
  name: string,
  domain: Directory,
  sources: ReadonlyMap<string, TypeSource>,
): string[] {
  const code = declarations.replaceAll(/\/\*[\s\S]*?\*\//g, "");

  const specifiers = new Map<string, string[]>();

  for (const [used, source] of sources) {
    if (used === name || !new RegExp(String.raw`\b${used}\b`).test(code)) {
      continue;
    }

    const specifier = (
      source.specifier ??
      (source.domain === domain
        ? `#${source.domain}/types/${used}.ts`
        : `#${source.domain}`)
    );

    specifiers.set(specifier, assemble(specifiers.get(specifier), [used]));
  }

  const lines = (internal: boolean) => {
    const listed = [...specifiers.keys()].filter((specifier) => {
      return specifier.startsWith("#") === internal;
    });

    return map(sort(listed), (specifier) => {
      return `import type { ${sort(specifiers.get(specifier) ?? []).join(", ")} } from "${specifier}";`;
    });
  };

  const packages = lines(false);

  const internals = lines(true);

  return packages.length > 0 && internals.length > 0
    ? [...packages, "", ...internals]
    : [...packages, ...internals];
}
