export interface ExtensionShape<
  Owned extends object = object,
  Slots extends object = object,
  Activation = unknown,
> {
  readonly name: string;
  readonly title?: string;
  readonly requires?: readonly string[];
  readonly when?: Activation;
  readonly owns?: Owned;
  readonly contributes?: {
    readonly [Slot in keyof Slots]?: readonly Slots[Slot][];
  };
}
