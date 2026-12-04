import { splitRecordSite } from "#metalbrain/records/utils/splitRecordSite.ts";

interface SiteLine {
  readonly path: string;
  readonly lines: string[];
}

/**
 * The lines naming `sites`, each run of consecutive sites naming lines of one
 * file joined on one line as `<path>:<lines>, <lines>`.
 *
 * @pure
 */
export function joinRecordSites(sites: readonly string[]): string[] {
  const joined: SiteLine[] = [];

  for (const site of sites) {
    const { path, start, end } = splitRecordSite(site);

    const previous = joined.at(-1);

    if (start === undefined) {
      joined.push({ path: site, lines: [] });
    } else {
      const lines = end === undefined ? String(start) : `${start}-${end}`;

      if (previous?.path === path && previous.lines.length > 0) {
        previous.lines.push(lines);
      } else {
        joined.push({ path, lines: [lines] });
      }
    }
  }

  return joined.map(({ path, lines }) => {
    return lines.length === 0 ? path : `${path}:${lines.join(", ")}`;
  });
}
