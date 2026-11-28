/**
 * How much a query leaf weighs over a set of documents.
 */
export interface LeafWeight {
  /**
   * The leaf's BM25 inverse document frequency.
   */
  readonly weight: number;
  /**
   * Count of documents the leaf matches.
   */
  readonly frequency: number;
  /**
   * Heaviest weight among the fields the leaf may match.
   */
  readonly heaviest: number;
  /**
   * Per document, the best field's weighted tier score, plus a tenth per other
   * matching field; `undefined` matching none.
   */
  readonly scores: readonly (number | undefined)[];
}
