import { keys } from "@auaust/toolkit/object";

import { createEmittedManifest } from "#project/build/index.ts";
import type { Plugin } from "#tools/vite/types/Plugin.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export function createEmittedManifestPlugin(
  name: string,
  options: { manifest: File; outDir: Directory },
): Plugin {
  const manifest = createEmittedManifest(options);

  return {
    name,
    async buildStart() {
      await manifest.removePrevious();
    },
    writeBundle(_options, bundle) {
      manifest.add(keys(bundle));
    },
    buildEnd(error) {
      if (error !== undefined) {
        manifest.fail();
      }
    },
    async closeBundle() {
      await manifest.write();
    },
  };
}
