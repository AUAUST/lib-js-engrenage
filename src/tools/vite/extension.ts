import { vite } from "#constants";
import { viteImportMetaTypes } from "#tools/vite/constants";
import type { Extension, FileLocation } from "#project/config";

// @debt the extension owns no config key, so its options come only from definer arguments
/**
 * Active when `vite` is installed; owns its cache and registers Vite
 * as a build tool.
 */
export default {
  name: "tools/vite",
  when: {
    installed: vite,
  },
  owns: {
    files: {
      "cache.vite": {
        title: "Cache",
        committed: false,
        async locate(config): Promise<FileLocation> {
          const cache = await config.resolve("cache");

          return { directory: cache.for(vite) };
        },
      },
    },
  },
  contributes: {
    "package.scripts": [
      {
        script: "build",
        stage: "main",
        async load() {
          const {
            resolveViteBuildCommand,
          } = await import("#tools/vite/operations/resolveViteBuildCommand.ts");

          return resolveViteBuildCommand;
        },
      },
    ],
    "build.tools": [
      {
        name: vite,
        package: vite,
        outDir: "dist",
        bundled: true,
        types: {
          browser: ["vite/client"],
          isomorphic: [viteImportMetaTypes],
          node: [viteImportMetaTypes],
        },
        globals: {
          browser: {
            "import.meta.env": "pure",
            "process.env.NODE_ENV": "pure",
          },
          isomorphic: {
            "import.meta.env": "pure",
          },
          node: {
            "import.meta.env": "pure",
          },
        },
        imports: {
          "*.{css,less,sass,scss,styl,stylus,pcss,postcss,sss}": {
            level: "pure",
            evaluation: "pure",
          },
          "*[?]url": {
            level: "pure",
            evaluation: "pure",
          },
          "*[?]raw": {
            level: "pure",
            evaluation: "pure",
          },
        },
        async loaders(config) {
          const {
            createGlobLoader,
          } = await import("#tools/vite/operations/createGlobLoader.ts");

          return { "import.meta.glob": await createGlobLoader(config) };
        },
      },
    ],
  },
} satisfies Extension;

declare global {
  namespace Engrenage {
    interface BuildTools {
      vite: true;
    }
  }
}
