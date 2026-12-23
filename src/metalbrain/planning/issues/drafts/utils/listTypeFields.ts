import type {
  ManifestField,
  ManifestTarget,
} from "#metalbrain/planning/issues/drafts/types";

export function listTypeFields(
  { types }: ManifestTarget,
  type: unknown,
): readonly ManifestField[] {
  return types.find(({ name }) => name === type)?.fields ?? [];
}
