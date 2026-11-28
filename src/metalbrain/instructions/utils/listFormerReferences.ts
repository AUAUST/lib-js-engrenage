import { posix } from "node:path";

/**
 * The references a fragment had under its former names.
 */
export function listFormerReferences({
  reference,
  formerly = [],
}: {
  /**
   * The fragment's current reference, beside which its former files sat.
   */
  reference: string;
  /**
   * The fragment's former names, without `.md`.
   */
  formerly?: readonly string[] | undefined;
}): readonly string[] {
  return formerly.map((former) => {
    return posix.join(posix.dirname(reference), `${former}.md`);
  });
}
