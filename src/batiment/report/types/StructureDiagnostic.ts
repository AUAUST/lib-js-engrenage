import type { OptionSource } from "#batiment/report/types/OptionSource.ts";
import type { StructureDiagnosticCode } from "#batiment/report/types/StructureDiagnosticCode.ts";
import type { Directory, File } from "#types";

/**
 * One finding of the structure check, which an `error` fails and a
 * `warning` does not.
 *
 * @experimental
 */
export interface StructureDiagnostic {
  readonly severity: "error" | "warning";
  readonly code: StructureDiagnosticCode;
  readonly message: string;
  /**
   * Whether the finding also stops sync.
   */
  readonly blocking?: true;
  /**
   * The ID of the finding's top-level namespace, absent on a finding concerning
   * several or none.
   */
  readonly namespace?: string;
  /**
   * The directory the finding concerns.
   */
  readonly path?: Directory;
  /**
   * The files the finding names.
   */
  readonly files: readonly File[];
  /**
   * The option the finding names.
   */
  readonly config?: OptionSource;
}
