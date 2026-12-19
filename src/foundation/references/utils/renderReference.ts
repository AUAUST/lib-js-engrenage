/**
 * An issue's canonical reference: `#<n>` where `target` is its repository,
 * `<owner>/<repo>#<n>` elsewhere.
 */
export function renderReference(
  {
    repository,
    number,
  }: {
    readonly repository: string;
    readonly number: number;
  },
  target?: string,
): string {
  return repository.toLowerCase() === target?.toLowerCase()
    ? `#${number}`
    : `${repository}#${number}`;
}
