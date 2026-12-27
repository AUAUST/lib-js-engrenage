export interface EntryShape {
  readonly name?: string | undefined;
  readonly stage?: string | undefined;
  readonly reads?: readonly string[] | undefined;
  readonly produces?: readonly string[] | undefined;
}
