import { join, map } from "@auaust/toolkit/array";

export function formatMarkdownTable(
  header: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  return join(
    map(
      [
        header,
        map(header, () => {
          return "---";
        }),
        ...rows,
      ],
      (cells) => {
        return `| ${join(cells, " | ")} |`;
      },
    ),
    "\n",
  );
}
