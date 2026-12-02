export interface StemContext {
  readonly repository: string | undefined;
  readonly registry: ReadonlyMap<string, string>;
}
