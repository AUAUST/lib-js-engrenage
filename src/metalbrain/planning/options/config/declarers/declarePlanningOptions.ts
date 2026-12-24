import { array, boolean, nonEmpty, pipe, string } from "valibot";

import { declare, unset } from "#foundation/options";
import { declareContractNames } from "#metalbrain/planning/options/config/declarers/declareContractNames.ts";
import { repositoriesSchema } from "#metalbrain/planning/options/config/schemas/repositoriesSchema.ts";
import { parseManifestRepository } from "#metalbrain/planning/options/utils/parseManifestRepository.ts";

/**
 * Declares the options planning acts on, for a host to compose into its config.
 */
export function declarePlanningOptions({
  sheetCommand,
}: {
  /**
   * The host's command generating the planning sheet, which the descriptions name.
   */
  readonly sheetCommand: string;
}) {
  return {
    repositories: declare(repositoriesSchema, {
      merge: {
        kind: "tree",
      },
      description: [
        "Repositories reached by short name, as `owner/repo` or a GitHub URL; `false` drops one.",
        "Adds to or replaces the current package and its installed same-scope dependencies, each registered under its unscoped name.",
        "Every `--repo` option accepts a short name.",
      ],
      optional: {
        value: {},
      },
    }),
    owners: declare(array(pipe(string(), nonEmpty())), {
      description: "GitHub users and organizations whose repositories agents may write to.",
      optional: unset("the owner of the current repository"),
    }),
    planning: declare(boolean(), {
      description: "Turns GitHub planning on: the snapshot, the planning sheet and the issue skills.",
      optional: {
        explain: "whether `repository` in package.json names a GitHub repository",
        compute(context: {
          readonly repository: string | { url: string } | undefined;
        }) {
          return parseManifestRepository(context.repository) !== undefined;
        },
      },
    }),
    contract: declareContractNames(sheetCommand),
  };
}
