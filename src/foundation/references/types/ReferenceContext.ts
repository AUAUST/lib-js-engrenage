/**
 * What short and bare references resolve against: the current `<owner>/<repo>`
 * and each registered short name's `<owner>/<repo>`, each read when needed.
 */
export interface ReferenceContext {
  repository(): Promise<string | undefined>;
  registry(): Promise<ReadonlyMap<string, string>>;
}
