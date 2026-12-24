import { entries, values } from "@auaust/toolkit/object";

/**
 * The repositories a config registers, by short name: those `configured`, but the
 * ones set to `false`, and `current` under its own name unless it is among them.
 */
export function registerRepositories(
  current: string | undefined,
  configured: Readonly<Record<string, string | false>>,
): ReadonlyMap<string, string> {
  const repositories = new Map<string, string>();

  const name = current?.split("/").at(-1);

  if (
    current !== undefined &&
    name !== undefined &&
    !values(configured).includes(current)
  ) {
    repositories.set(name, current);
  }

  for (const [short, repository] of entries(configured)) {
    if (repository === false) {
      repositories.delete(short);
    } else {
      repositories.set(short, repository);
    }
  }

  return repositories;
}
