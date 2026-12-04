import type { IssueEndpoint } from "#tools/github/issues/contract/types/IssueEndpoint.ts";

const issuePath = /^repos\/([^/]+)\/([^/]+)\/issues(?:\/(.+))?$/;

const placeholder = /^(?:\{\w+\}|:\w+)$/;

export function readIssueEndpoint(endpoint: string): IssueEndpoint | undefined {
  const match = issuePath.exec(endpoint);

  if (match === null) {
    return;
  }

  const [, owner = "", repository = "", path] = match;

  return {
    repository: placeholder.test(owner) || placeholder.test(repository)
      ? undefined
      : `${owner}/${repository}`,
    path: path === undefined ? [] : path.split("/"),
  };
}
