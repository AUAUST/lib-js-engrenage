import { debtMarker } from "#metalbrain/debt/constants";

/**
 * The statement of the debt marker opening a comment's `text`, its lines joined
 * once their leading whitespace and `*` are stripped; `undefined` when the
 * comment opens with no marker followed by a statement.
 */
export function readDebtStatement(text: string): string | undefined {
  const normalized = text
    .split("\n")
    .map((line) => line.replace(/^[\s*]+/u, "").trim())
    .filter((line) => line !== "")
    .join(" ");

  if (!normalized.startsWith(debtMarker)) {
    return;
  }

  const rest = normalized.slice(debtMarker.length);

  return /^\s\S/u.test(rest) ? rest.trim() : undefined;
}
