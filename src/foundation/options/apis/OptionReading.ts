/**
 * An option as its sources set it.
 */
export interface OptionReading<Input, Output, Context> {
  /**
   * What the sources give together, valid, no declared default applied.
   */
  readonly input: Input;
  /**
   * The option's value, computed at each call.
   *
   * @throws When the input fails a check depending on `context`, or a required
   * value is missing.
   */
  resolve(context: Context): Output;
}
