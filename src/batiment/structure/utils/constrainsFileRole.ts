import type { NamedFileRole } from "#batiment/structure/types/NamedFileRole.ts";

export function constrainsFileRole({ contract }: NamedFileRole): boolean {
  return contract.unique || contract.required;
}
