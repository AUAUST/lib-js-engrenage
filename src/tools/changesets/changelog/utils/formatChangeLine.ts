import type { ChangeLine } from "#tools/changesets/changelog/types";

/**
 * Renders a change as its changelog line, its migration note nested under it as
 * a `- Migrate:` item with its steps numbered under that.
 */
export function formatChangeLine({
  verb,
  breaking,
  description,
  hash,
  migration,
}: ChangeLine): string {
  const mark = breaking ? "!" : "";
  const suffix = hash == null ? "" : ` (${hash})`;
  const line = `- ${verb}${mark} ${description}${suffix}`;

  if (migration == null) {
    return line;
  }

  const note = migration.text === "" ? "" : ` ${migration.text}`;

  return [
    line,
    `  - Migrate:${note}`,
    ...migration.steps.map((step, index) => `    ${index + 1}. ${step}`),
  ].join("\n");
}
