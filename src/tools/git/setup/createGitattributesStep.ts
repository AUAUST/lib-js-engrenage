import { some } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { listBlockMarkers } from "#foundation/blocks";
import { toBlockSyntax } from "#project/sync";
import {
  attributesBlock,
  gitattributesComments,
  gitattributesFile,
} from "#tools/git/constants";
import type { Step } from "#project/steps";

export function createGitattributesStep(): Step {
  return {
    name: gitattributesFile,
    message: `Add the engrenage attributes block to ${gitattributesFile}?`,
    async isMissing({ filesystem }) {
      const content = await filesystem.read(gitattributesFile);

      return (
        content === undefined ||
        !some(
          listBlockMarkers(content, toBlockSyntax(gitattributesComments)),
          ({ directive }) => {
            return directive === "attributes";
          },
        )
      );
    },
    async plan({ filesystem }) {
      const existing = trim((await filesystem.read(gitattributesFile)) ?? "");

      await filesystem.write(
        gitattributesFile,
        existing === "" ? attributesBlock : `${attributesBlock}\n${existing}\n`,
      );
    },
  };
}
