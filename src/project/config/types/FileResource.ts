import type { MaybePromise } from "@auaust/toolkit/types";

import type { ConfigResolver } from "#project/config/types/ConfigResolver.ts";
import type { FileLocation } from "#project/config/types/FileLocation.ts";

/**
 * A file, directory or glob set an extension owns under `owns.files`,
 * located while its owner is active; two resources at the same path fail
 * the `resources` key.
 *
 * @stable
 */
export interface FileResource {
  /**
   * Locates the resource in `config`'s scope, `undefined` for none; rejecting
   * fails only its reads and the listings its flags match.
   */
  locate(config: ConfigResolver): MaybePromise<FileLocation | undefined>;
  /**
   * `project` resources are located once, through the root, `scoped` ones in
   * each scope, through its config; defaults to `project`.
   */
  readonly scope?: "project" | "scoped";
  /**
   * Display name; defaults to the owner's title, then its name.
   */
  readonly title?: string;
  /**
   * Whether the resource is committed; `false` adds it to `.gitignore` and the
   * ESLint ignores. Defaults to `true`.
   */
  readonly committed?: boolean;
  /**
   * Whether a tool generates the resource; `true` adds it to `.prettierignore`.
   * Defaults to `false`.
   */
  readonly generated?: boolean;
  /**
   * Whether Prettier formats the resource; defaults to committed and
   * not generated.
   */
  readonly formatted?: boolean;
  /**
   * Whether ESLint lints the resource; `false` adds it to the ESLint ignores.
   * Defaults to `true`.
   */
  readonly linted?: boolean;
  /**
   * Whether lines are only ever appended; `true` merges it with `merge=union` in
   * `.gitattributes`. Defaults to `false`.
   */
  readonly appendOnly?: boolean;
  /**
   * Whether `git diff` shows its changes; `false` marks it `-diff` in
   * `.gitattributes`. Defaults to `true`.
   */
  readonly diffed?: boolean;
  /**
   * The only gate steps reading or rewriting the resource, as `gate --all --skip`
   * names them; left out, every step. Files neither formatted nor linted also
   * need `formatted` and `linted` false.
   *
   * @experimental
   */
  readonly readBy?: readonly string[];
  /**
   * Whether other extensions may own parts of the resource, as `<resource>#<part>`
   * under `owns.parts`. Defaults to `false`.
   */
  readonly parts?: boolean;
}
