type Accepting<Empty, Value> = Value extends unknown
  ? Empty extends Readonly<Value>
    ? Readonly<Value>
    : never
  : never;

type Widened<Empty, Value> = [Accepting<Empty, Value>] extends [never]
  ? Empty
  : Accepting<Empty, Value>;

/**
 * The type of a `Fallback` default beside `Value`: an empty array or object takes
 * the members of `Value` it could be, having no item or key to tell its own.
 */
export type DefaultValue<Fallback, Value> = Fallback extends readonly []
  ? Widened<Fallback, Value>
  : Fallback extends object
    ? [keyof Fallback] extends [never]
      ? Widened<Fallback, Value>
      : Fallback
    : Fallback;
