import type { OptionSource } from "#batiment/report/types/OptionSource.ts";
import type { StructureDiagnosticCode } from "#batiment/report/types/StructureDiagnosticCode.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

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
   * The top-level namespace of the finding, absent on an import cycle.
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
