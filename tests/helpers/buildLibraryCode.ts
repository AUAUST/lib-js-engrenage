import { build } from "vite";

import { flat, flatMap, join, map } from "@auaust/toolkit/array";

import type { Directory, File } from "#types";

export async function buildLibraryCode(
  root: Directory,
  entry: File,
): Promise<string> {
  const output = await build({
    root,
    configFile: false,
    logLevel: "silent",
    resolve: {
      tsconfigPaths: true,
    },
    build: {
      write: false,
      lib: {
        entry,
        formats: ["es"],
      },
    },
  });

  const code = flatMap(flat([output]), (result) => {
    return "output" in result
      ? map(result.output, (chunk) => {
          return "code" in chunk ? chunk.code : "";
        })
      : [];
  });

  return join(code, "\n");
}
