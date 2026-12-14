/**
 * The path of a `package.json` value: a top-level property, then the keys of
 * the objects nested in it.
 */
export type PackageFieldLocation = readonly [string, ...string[]];
