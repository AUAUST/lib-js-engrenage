import {
  gitReader as originReader,
  type GitReader,
} from "#metalbrain/planning";
import { readManifestRepository } from "#tools/github/operations/readManifestRepository.ts";

/**
 * Metalbrain's Git reader, the current repository being the one `package.json`
 * states before the one `origin` names.
 */
export const gitReader: GitReader = {
  ...originReader,
  async readRepository(root) {
    return (
      (await readManifestRepository(root)) ??
      (await originReader.readRepository(root))
    );
  },
};
