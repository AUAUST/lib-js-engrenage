/**
 * What short issue sites resolve against: the current `<owner>/<repo>` and each
 * registered short name's `<owner>/<repo>`.
 */
export interface RecordSiteContext {
  repository(): Promise<string | undefined>;
  registry(): Promise<ReadonlyMap<string, string>>;
}
