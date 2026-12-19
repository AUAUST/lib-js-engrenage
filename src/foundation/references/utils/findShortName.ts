export function findShortName(
  repository: string,
  registry: ReadonlyMap<string, string>,
): string | undefined {
  const name = repository.toLowerCase();

  return [...registry].find(([, registered]) => {
    return registered.toLowerCase() === name;
  })?.[0];
}
