import type { File } from "#types";

/**
 * A file matching no role of its top-level namespace, under the diagnostic code
 * naming its nearest cause.
 *
 * @experimental
 */
export type StrayFile =
  | {
      readonly code: "unselected-language";
      readonly file: File;
      readonly language: string;
      readonly environment: string;
      /**
       * The languages the environment selects.
       */
      readonly selected: readonly string[];
    }
  | {
      readonly code: "mislocated-file";
      readonly file: File;
      /**
       * The roles matching the file, each with the ID of its namespace.
       */
      readonly roles: readonly {
        readonly namespace: string;
        readonly role: string;
      }[];
    }
  | {
      readonly code: "unclassified-file";
      readonly file: File;
    };
