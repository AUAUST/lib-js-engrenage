import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

/**
 * Where a record kind stores its entries.
 */
export type RecordLocation =
  | {
      /**
       * Holds `<group>.yml` files, each with its `purpose`, beside the
       * generated `index.yml`.
       */
      readonly directory: Directory;
    }
  | {
      /**
       * Holds the kind's only group, named after the kind, without a
       * purpose or index.
       */
      readonly file: File;
    };
