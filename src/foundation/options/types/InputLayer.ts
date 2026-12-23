/**
 * Default values applied under an input: a partial input by input name, in the
 * config's own shape, `name` reporting them as a value's source.
 */
export interface InputLayer {
  readonly name: string;
  readonly values: Readonly<Record<string, unknown>>;
}
