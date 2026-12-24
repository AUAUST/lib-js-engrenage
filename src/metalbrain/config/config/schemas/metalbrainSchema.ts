import { declare, declareObject, unset } from "#foundation/options";
import { declareClaudeOptions } from "#metalbrain/claude";
import { declarePlanningOptions, repositorySchema } from "#metalbrain/planning";
import { declareAgentOptions } from "#metalbrain/runtimes";

export const metalbrainSchema = declareObject(
  {
    ...declareAgentOptions(),
    ...declareClaudeOptions(),
    github: declareObject(
      {
        repository: declare(repositorySchema, {
          description: "The current repository, as `owner/repo` or a GitHub URL.",
          optional: unset("the one Git's `origin` remote names"),
        }),
        ...declarePlanningOptions({ sheetCommand: "metalbrain sync" }),
      },
      {
        description: "The GitHub repositories agents work with, and issue planning.",
        optional: true,
      },
    ),
  },
  {
    optional: true,
  },
);
