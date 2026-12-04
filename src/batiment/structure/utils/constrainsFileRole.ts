import type { NamedFileRole } from "#batiment/structure/types";

export function constrainsFileRole({ contract }: NamedFileRole): boolean {
  return contract.unique || contract.required;
}
