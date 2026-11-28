/**
 * An option's default: a fixed `value`, or one `compute` derives from the resolve
 * context, which `explain` describes in the option's schema.
 */
export type Default<Value, Context> =
  | { readonly value: Value }
  | {
      readonly explain: string;
      compute(context: Context): Value;
    };
