/**
 * A workspace package a release updates as a dependency, with its new version.
 */
export interface UpdatedDependency {
  readonly name: string;
  readonly newVersion: string;
}
