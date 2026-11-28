/**
 * A doc tag read and validated against its declaration.
 *
 * @experimental
 */
export interface DocTag {
  /**
   * The tag name without its `@`.
   */
  readonly name: string;
  /**
   * The `{…}` type expression without its braces, when the tag carries one.
   */
  readonly type?: string;
  /**
   * The parameter, type parameter or name the tag documents, when its declaration
   * takes a subject.
   */
  readonly subject?: string;
  /**
   * `true` for a bodiless tag, else the body text, or its schema's output when
   * its declaration has one.
   */
  readonly value: unknown;
}
