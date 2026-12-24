export interface StemContext {
  readonly repository: string | undefined;
  readonly registry: ReadonlyMap<string, string>;
  /**
   * Where the host states the current repository, as messages say it.
   */
  readonly repositoryOption: string;
  readonly unresolvedHint?: string | undefined;
}
