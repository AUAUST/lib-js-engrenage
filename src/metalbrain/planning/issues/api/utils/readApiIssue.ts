import { readApiRepository } from "#metalbrain/planning/issues/api/utils/readApiRepository.ts";

export function readApiIssue(url: string): {
  readonly repository: string;
  readonly number: number;
} {
  const match = /^(.*)\/issues\/(\d+)$/.exec(url);

  if (match?.[1] === undefined || match[2] === undefined) {
    throw new Error(`${url} is not a GitHub API issue URL`);
  }

  return {
    repository: readApiRepository(match[1]),
    number: Number(match[2]),
  };
}
