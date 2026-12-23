import { array, number, object, string } from "valibot";

import { validate } from "#foundation/options";
import { readApiRepository } from "#metalbrain/planning/issues/api/utils/readApiRepository.ts";
import { splitRepository } from "#metalbrain/planning/issues/api/utils/splitRepository.ts";
import type { GithubClient } from "#metalbrain/planning/issues/api/types";

interface Location {
  readonly repository: string;
  readonly number: number;
}

const subIssuesSchema = array(
  object({ repository_url: string(), number: number() }),
);

export async function fetchSubIssues(
  client: GithubClient,
  { repository, number: parent }: Location,
): Promise<readonly Location[]> {
  const children = validate(
    subIssuesSchema,
    await client.paginate(
      "GET /repos/{owner}/{repo}/issues/{issue_number}/sub_issues",
      {
        ...splitRepository(repository),
        issue_number: parent,
      },
    ),
    `sub-issues of ${repository}#${parent}`,
  );

  return children.map((child) => {
    return {
      repository: readApiRepository(child.repository_url),
      number: child.number,
    };
  });
}
