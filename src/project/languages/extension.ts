import {
  builtinCommentSyntaxes,
  builtinLanguageExtension,
  commentSyntaxEntry,
  toolchainEntry,
} from "#project/languages/constants";
import type { Extension } from "#project/config";

/**
 * Owns the `languages.comments` slot, each language's comment syntax keyed by
 * its batiment name, and the `languages.toolchains` slot, the engrenage commands
 * running each language's tools; its batiment language extension registers the
 * `css`, `markdown`, `yaml`, `python` and `liquid` languages, whose comment
 * syntax it contributes.
 */
export default {
  name: "project/languages",
  batiment: builtinLanguageExtension,
  owns: {
    slots: {
      "languages.comments": {
        cardinality: "one",
        entry: commentSyntaxEntry,
      },
      "languages.toolchains": {
        entry: toolchainEntry,
      },
    },
  },
  contributes: {
    "languages.comments": builtinCommentSyntaxes,
  },
} satisfies Extension;
