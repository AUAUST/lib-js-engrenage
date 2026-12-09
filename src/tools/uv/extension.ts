import { uncommittedDirectories, uv, uvToolchain } from "#tools/uv/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active while an active environment selects Python; contributes the `uv` command
 * and its toolchain entry, and owns the uncommitted virtual environments and
 * bytecode caches within each active foreign namespace selecting Python.
 */
export default {
  name: "tools/uv",
  when: {
    language: uvToolchain.language,
  },
  owns: {
    files: {
      "uv.environments": {
        title: "Python virtual environments",
        committed: false,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listPythonDirectoryGlobs,
          } = await import("#tools/uv/operations/listPythonDirectoryGlobs.ts");

          const globs = await listPythonDirectoryGlobs(
            config,
            uncommittedDirectories.environments,
          );

          return globs.length === 0 ? undefined : { globs };
        },
      },
      "uv.bytecode": {
        title: "Python bytecode caches",
        committed: false,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listPythonDirectoryGlobs,
          } = await import("#tools/uv/operations/listPythonDirectoryGlobs.ts");

          const globs = await listPythonDirectoryGlobs(
            config,
            uncommittedDirectories.bytecode,
          );

          return globs.length === 0 ? undefined : { globs };
        },
      },
    },
  },
  contributes: {
    "languages.toolchains": [uvToolchain],
    "cli.commands": [
      {
        name: uv,
        async load() {
          const {
            createUvCommand,
          } = await import("#tools/uv/operations/createUvCommand.ts");

          return createUvCommand();
        },
      },
    ],
  },
} satisfies Extension;
