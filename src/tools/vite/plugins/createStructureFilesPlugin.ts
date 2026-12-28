import { readdir, rm } from "node:fs/promises";
import { basename, join, resolve } from "node:path";

import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { pathExists } from "#foundation/filesystem";
import type { Plugin } from "#tools/vite/types";
import type { File } from "#types";

/**
 * Removes from each output the files named in `files` that Vite copied there
 * from the public directory, before the bundle is written.
 */
export function createStructureFilesPlugin(
  name: string,
  { files }: { files: ReadonlySet<File> },
): Plugin {
  return {
    name,
    apply: "build",
    renderStart: {
      order: "post",
      sequential: true,
      async handler({ dir }) {
        const { root, publicDir, build } = this.environment.config;

        const outDir = resolve(root, dir ?? build.outDir);

        if (
          !build.write ||
          !build.copyPublicDir ||
          publicDir === "" ||
          publicDir === outDir ||
          !(await pathExists(publicDir))
        ) {
          return;
        }

        const copied = filter(
          await readdir(publicDir, { recursive: true }),
          (file) => files.has(basename(file)),
        );

        await awaitAll(
          map(copied, (file) => rm(join(outDir, file), { force: true })),
        );
      },
    },
  };
}
