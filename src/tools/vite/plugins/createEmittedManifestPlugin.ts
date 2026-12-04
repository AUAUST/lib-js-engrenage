import { keys } from "@auaust/toolkit/object";

import { createEmittedManifest } from "#project/build";
import type { Plugin } from "#tools/vite/types";
import type { Directory, File } from "#types";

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
