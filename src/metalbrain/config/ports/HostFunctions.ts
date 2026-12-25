import type { BlockFillers } from "#foundation/blocks";
import type { HookGuards } from "#metalbrain/claude";
import type { HostRuleGenerator } from "#metalbrain/config/ports/HostRuleGenerator.ts";
import type { SourceComment } from "#metalbrain/debt";
import type { LinkedCheckout } from "#metalbrain/planning";
import type { Directory, File, Globs, PackageName } from "#types";

/**
 * The answers only the program hosting metalbrain can give, each optional.
 */
export interface HostFunctions extends HookGuards {
  /**
   * The comments of the project's handwritten sources. Without it, `debt`
   * fails, naming it.
   */
  listComments?(): readonly SourceComment[] | Promise<readonly SourceComment[]>;
  /**
   * The lint reports of an edited `file`, an absolute path, no fix settles, or
   * `undefined`. Without it, there is none.
   */
  lintEdit?(file: File): string | undefined | Promise<string | undefined>;
  /**
   * `content` formatted as the project's `file` is. Without it, content is
   * written as it is.
   */
  format?(content: string, file: File): string | Promise<string>;
  /**
   * The checkouts linked to the one at `root`, by package name. Without
   * it, none is linked.
   */
  listLinkedCheckouts?(
    root: Directory,
  ):
    | Readonly<Record<string, LinkedCheckout>>
    | Promise<Readonly<Record<string, LinkedCheckout>>>;
  /**
   * Every file kept local to a checkout, in .gitignore syntax, given metalbrain's
   * `own`. Without it, only `own`, beside what Git ignores.
   */
  listLocalFiles?(own: Globs): Globs | Promise<Globs>;
  /**
   * The directory keeping the cache `name`. Without it, the folder of that name
   * in `.cache`, in `node_modules`.
   */
  locateCache?(name: string): Directory | Promise<Directory>;
  /**
   * The names `@extension` blocks test, beside metalbrain's own. Without
   * it, only those.
   */
  listFeatures?(): readonly string[] | Promise<readonly string[]>;
  /**
   * The names, without `@`, of the directives and line markers others fill or
   * own in instruction files, left as they are. Without it, any directive but
   * metalbrain's own fails.
   */
  listDirectives?(): readonly string[] | Promise<readonly string[]>;
  /**
   * The content of each directive the host fills, by its name without `@`, none
   * being one of metalbrain's own. Without it, only those are filled.
   */
  listFillers?(): Readonly<BlockFillers> | Promise<Readonly<BlockFillers>>;
  /**
   * The host's generators of rules and directory descriptions, `package` naming
   * the one contributing it. Without it, there is none beside metalbrain's own.
   */
  listRuleGenerators?():
    readonly HostRuleGenerator[] | Promise<readonly HostRuleGenerator[]>;
  /**
   * The permission rules the harness settings deny, added to the settings' own.
   * Without it, none is added.
   */
  listDeniedPermissions?(): readonly string[] | Promise<readonly string[]>;
  /**
   * The absolute path of the module the listed package `name` exports as `path`,
   * without `./`, or `undefined` for the installed one. Without it, each is the
   * installed one, the file its `package.json` exports.
   */
  locateExport?(
    name: PackageName,
    path: string,
  ): File | undefined | Promise<File | undefined>;
}
