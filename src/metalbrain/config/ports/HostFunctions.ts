import type { LinkedCheckout } from "#metalbrain/planning";
import type { Directory, File } from "#types";

/**
 * The answers only the program hosting metalbrain can give, each optional.
 */
export interface HostFunctions {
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
   * The directory keeping the cache `name`. Without it, the folder of that name
   * in `.cache`, in `node_modules`.
   */
  locateCache?(name: string): Directory | Promise<Directory>;
}
