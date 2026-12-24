import { posix } from "node:path";

import { isError } from "@auaust/toolkit/error";
import { freeze } from "@auaust/toolkit/object";

import { parseJson } from "#foundation/json";
import type { ReadableFilesystem } from "#batiment/files";
import type {
  StructureDiagnostic,
  StructureDiagnosticCode,
} from "#batiment/report";
import type { File } from "#types";

function createDiagnostic(
  code: StructureDiagnosticCode,
  file: File,
  message: string,
): StructureDiagnostic {
  return freeze({
    severity: "error",
    code,
    message,
    path: posix.dirname(file),
    files: freeze([file]),
  });
}

/**
 * Reads the metafile `file` through `resolve`, or the diagnostic ignoring it
 * when it cannot be read or parsed, or `resolve` refuses its content.
 */
export async function readMetafile<Metadata>(
  filesystem: ReadableFilesystem,
  file: File,
  resolve: (content: unknown, file: File) => Metadata,
): Promise<
  { readonly metadata: Metadata } | { readonly diagnostic: StructureDiagnostic }
> {
  const text = await filesystem.read(file);

  if (text === undefined) {
    return {
      diagnostic: createDiagnostic(
        "unreadable-metafile",
        file,
        `${file} was listed but cannot be read; ignoring it`,
      ),
    };
  }

  let content: unknown;

  try {
    content = parseJson(text, file);
  } catch (error) {
    if (!isError(error)) {
      throw error;
    }

    return {
      diagnostic: createDiagnostic(
        "unreadable-metafile",
        file,
        `${file} is ignored: ${error.message}`,
      ),
    };
  }

  try {
    return { metadata: resolve(content, file) };
  } catch (error) {
    if (!isError(error)) {
      throw error;
    }

    return {
      diagnostic: createDiagnostic(
        "invalid-metafile",
        file,
        `${file} is ignored: ${error.message}`,
      ),
    };
  }
}
