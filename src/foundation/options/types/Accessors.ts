/**
 * Getters resolving each field once; only their `optional` counterparts
 * return nullish values.
 */
export type Accessors<Fields> = {
  readonly [Field in keyof Fields]-?: NonNullable<Fields[Field]>;
} & {
  readonly optional: {
    readonly [Field in keyof Fields]-?: Fields[Field];
  };
};
