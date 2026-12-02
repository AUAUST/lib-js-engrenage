export interface StemContext {
  readonly repository: string | undefined;
  readonly registry: ReadonlyMap<string, string>;
  readonly unresolvedHint?: string | undefined;
}
