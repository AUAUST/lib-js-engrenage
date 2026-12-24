import { array, boolean, nonEmpty, pipe, string } from "valibot";

import { declare, unset } from "#foundation/options";
import { declareContractNames } from "#metalbrain/planning/options/config/declarers/declareContractNames.ts";
import { labelsSchema } from "#metalbrain/planning/options/config/schemas/labelsSchema.ts";
import { repositoriesSchema } from "#metalbrain/planning/options/config/schemas/repositoriesSchema.ts";
import { parseManifestRepository } from "#metalbrain/planning/options/utils/parseManifestRepository.ts";

/**
 * Declares the options planning acts on, for a host to compose into its config.
 */
export function declarePlanningOptions({
  sheetCommand,
  registeredBase,
  planningDefault = "off",
}: {
  /**
   * The host's command generating the planning sheet, which the descriptions name.
   */
  readonly sheetCommand: string;

  /**
   * The repositories the host registers by itself, in the words the option's
   * description gives them.
   */
  readonly registeredBase?: string;

  /**
   * When the host turns planning on by itself, in the words the option's
   * description gives it.
   */
  readonly planningDefault?: string;
}) {
  return {
    repositories: declare(repositoriesSchema, {
      merge: {
        kind: "tree",
      },
      description: [
        "Repositories reached by short name, as `owner/repo` or a GitHub URL; `false` drops one.",
        ...(registeredBase === undefined
          ? []
          : [`Adds to or replaces ${registeredBase}.`]),
        "Every `--repo` option accepts a short name.",
      ],
      optional: {
        value: {},
      },
    }),
    labels: declare(labelsSchema, {
      merge: {
        kind: "tree",
      },
      description: "Labels of the current repository, by name: a description, or `{ description, color }`. `metalbrain github labels sync` applies them.",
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
        explain: planningDefault,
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
