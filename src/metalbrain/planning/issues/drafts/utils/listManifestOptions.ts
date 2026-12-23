import type { ManifestField } from "#metalbrain/planning/issues/drafts/types";

export function listManifestOptions(
  labels: readonly string[],
  fields: readonly ManifestField[],
): ReadonlyMap<string, readonly string[]> {
  return new Map([
    ["labels", labels],
    ...fields
      .filter(({ options }) => options.length > 0)
      .map(({ name, options }) => {
        return [name, options.map((option) => option.name)] as const;
      }),
  ]);
}
