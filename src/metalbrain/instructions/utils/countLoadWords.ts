import type { Load } from "#metalbrain/instructions/types";

/**
 * The words of the texts `loads` hold, each text counted once.
 */
export function countLoadWords(loads: readonly Load[]): number {
  const texts = new Map(
    loads.map(({ source, section, words }) => {
      return [JSON.stringify([source, section]), words];
    }),
  );

  return [...texts.values()].reduce((total, words) => total + words, 0);
}
