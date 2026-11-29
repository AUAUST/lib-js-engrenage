/**
 * One kind of test file a namespace kind's namespaces hold, matched by its marker
 * and granted by how it reaches the namespaces holding the package entries.
 */
export interface TestVariant {
  readonly name: string;
  /**
   * The glob part between test suffix and extension marking the variant's files;
   * empty for unmarked test files.
   */
  readonly marker: string;
  /**
   * The builds the variant's files run against: the source, the build
   * output, or both.
   */
  readonly against: readonly ("source" | "dist")[];
  /**
   * How the variant's files reach the package entries' namespaces in a published
   * package: by package name, or `#…` aliases.
   */
  readonly through: "public-entries" | "internal-aliases";
}
