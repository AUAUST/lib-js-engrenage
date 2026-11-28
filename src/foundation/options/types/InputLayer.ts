/**
 * Default values applied under an input by dotted path, `name` reporting them
 * as a value's source.
 */
export interface InputLayer {
  readonly name: string;
  readonly values: Readonly<Record<string, unknown>>;
}
