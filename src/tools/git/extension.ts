import {
  gitattributesComments,
  gitattributesFile,
  gitLanguageExtension,
  ignoreComments,
  ignoreFileEntry,
} from "#tools/git/constants";
import type { Extension, FileLocation } from "#project/config";
import type { File } from "#types";

/**
 * Owns the `ignore.files` slot, the `git` config key, `.gitignore`,
 * `.gitattributes`, the `ignore` directive, through which the `blocks` target
 * fills the `@ignore` blocks of every contributed ignore file, `.gitignore`
 * included, and the `attributes` directive, which fills the `@attributes` block of
 * `.gitattributes` from resource flags; its batiment language extension registers
 * the `ignore` and `gitattributes` languages, whose comment syntax it contributes.
 */
export default {
  name: "tools/git",
  batiment: gitLanguageExtension,
  owns: {
    slots: {
      "ignore.files": { entry: ignoreFileEntry },
    },
    keys: {
      git: {
        scope: "project",
        input: "git",
        async load() {
          const {
            gitSection,
          } = await import("#tools/git/config/sections/gitSection.ts");

          return gitSection;
        },
      },
    },
    files: {
      gitignore: {
        async locate(config): Promise<FileLocation | undefined> {
          const { gitignore } = await config.resolve("git");

          const file = await gitignore;

          return file === undefined ? undefined : { file };
        },
      },
      gitattributes: {
        locate(): FileLocation {
          return { file: gitattributesFile };
        },
      },
    },
    directives: {
      ignore: {
        async files(config): Promise<readonly File[]> {
          const {
            listIgnoreFiles,
          } = await import("#tools/git/operations/listIgnoreFiles.ts");

          return listIgnoreFiles(config);
        },
        async load() {
          const {
            fillIgnoreBlock,
          } = await import("#tools/git/operations/fillIgnoreBlock.ts");

          return fillIgnoreBlock;
        },
      },
      attributes: {
        files(): Promise<readonly File[]> {
          return Promise.resolve([gitattributesFile]);
        },
        async load() {
          const {
            fillAttributesBlock,
          } = await import("#tools/git/operations/fillAttributesBlock.ts");

          return fillAttributesBlock;
        },
      },
    },
  },
  contributes: {
    "ignore.files": [
      {
        name: "gitignore",
        async load() {
          const {
            createGitignorePresets,
          } = await import("#tools/git/operations/createGitignorePresets.ts");

          return createGitignorePresets;
        },
      },
    ],
    "languages.comments": [ignoreComments, gitattributesComments],
  },
} satisfies Extension;
