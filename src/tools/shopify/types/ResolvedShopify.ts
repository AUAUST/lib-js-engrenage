export interface ResolvedShopify {
  /**
   * The app config `build` uses, by name or file; `undefined` for the only one.
   */
  readonly appConfig: string | undefined;
}
