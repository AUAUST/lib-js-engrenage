export interface RankedDocument<Document> {
  readonly document: Document;
  readonly score: number;
  /**
   * Score over that of a document matching every leaf exactly in its heaviest
   * field, capped at `1`.
   */
  readonly similarity: number;
}
