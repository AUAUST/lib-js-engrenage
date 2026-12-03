/**
 * The path a path site names and its line or line range, as `<path>`,
 * `<path>:<line>` or `<path>:<start>-<end>`; the whole site as its path when
 * it ends with no line.
 *
 * @pure
 */
export function splitRecordSite(site: string): {
  readonly path: string;
  readonly start?: number;
  readonly end?: number;
} {
  const match = /^(?<path>.*):(?<start>\d+)(?:-(?<end>\d+))?$/u.exec(site);

  if (match?.groups?.path === undefined || match.groups.start === undefined) {
    return { path: site };
  }

  const { path, start, end } = match.groups;

  return {
    path,
    start: Number(start),
    ...(end !== undefined && { end: Number(end) }),
  };
}
