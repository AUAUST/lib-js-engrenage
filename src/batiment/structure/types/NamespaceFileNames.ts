/**
 * The file names of a top-level domain's surface (`index`) and package
 * entry (`entry`), each `undefined` when its roles, or for the index its
 * languages, name none.
 *
 * @experimental
 */
export interface NamespaceFileNames {
  readonly indexFile: string | undefined;
  readonly entryFile: string | undefined;
}
