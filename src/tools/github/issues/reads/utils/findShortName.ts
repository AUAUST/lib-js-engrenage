import type { StemContext } from "#tools/github/issues/reads/types/StemContext";

export function findShortName(
  repository: string,
  { registry }: Pick<StemContext, "registry">,
): string | undefined {
  const name = repository.toLowerCase();

  return [...registry].find(([, registered]) => {
    return registered.toLowerCase() === name;
  })?.[0];
}
