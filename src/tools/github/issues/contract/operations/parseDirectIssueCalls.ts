import { isNotUndefined } from "@auaust/toolkit";

import {
  parseShell,
  readShellProgram,
  readShellText,
  type ShellCommand,
  type ShellWord,
} from "#foundation/shell/index";
import { issueBypassVariable } from "#tools/github/issues/contract/constants";
import { readApiRequest } from "#tools/github/issues/contract/utils/readApiRequest";
import { readIssueEndpoint } from "#tools/github/issues/contract/utils/readIssueEndpoint";
import type { DirectIssueCall } from "#tools/github/issues/contract/types/DirectIssueCall";
import type { GithubApiRequest } from "#tools/github/issues/contract/types/GithubApiRequest";

type DirectIssueShape = Omit<DirectIssueCall, "bypass" | "label">;

const issueSubcommands: ReadonlyMap<string, DirectIssueCall["kind"]> = new Map([
  ["view", "read"],
  ["list", "search"],
  ["status", "search"],
  ["create", "create"],
  ["edit", "edit"],
  ["reopen", "edit"],
  ["comment", "comment"],
  ["close", "close"],
  ["delete", "user"],
  ["transfer", "user"],
  ["lock", "user"],
  ["unlock", "user"],
  ["pin", "user"],
  ["unpin", "user"],
  ["develop", "user"],
]);

const relationPaths: ReadonlyMap<string, DirectIssueShape["option"]> = new Map([
  ["sub_issues", "--tree"],
  ["parent", undefined],
  ["dependencies/blocked_by", undefined],
  ["labels", undefined],
  ["issue-field-values", undefined],
]);

const relationWritePath = /^(?:sub_issues?|dependencies\/blocked_by|labels|issue-field-values)(?:\/|$)/;

const graphqlMutations: readonly (readonly [
  RegExp,
  DirectIssueCall["kind"],
])[] = [
  [
    /\b(?:deleteIssue|deleteIssueComment|transferIssue|lockLockable|unlockLockable|pinIssue|unpinIssue|createLinkedBranch)\s*\(/,
    "user",
  ],
  [/\b(?:addComment|updateIssueComment)\s*\(/, "comment"],
  [/\bcloseIssue\s*\(/, "close"],
  [/\bcreateIssue\s*\(/, "create"],
  [/\b(?:\w*Issue\w*|\w*Labelable)\s*\(/, "edit"],
];

function writesText({ fields, input }: GithubApiRequest): boolean {
  return input || fields.has("body") || fields.has("title");
}

/**
 * The `gh issue` form to name for a REST write whose text the checks cannot
 * read, sent through `--input`.
 */
function judgeInput(
  { input }: GithubApiRequest,
  form: NonNullable<DirectIssueCall["judgedForm"]>,
): DirectIssueCall["judgedForm"] {
  return input ? form : undefined;
}

function classifyMutation(
  query: string,
  api: GithubApiRequest,
): DirectIssueShape | undefined {
  const kind = graphqlMutations.find(([pattern]) => pattern.test(query))?.[1];

  if (kind === "create") {
    return { kind, judgedForm: "gh issue create" };
  }

  if (kind === "comment") {
    return { kind, judgedForm: "gh issue comment" };
  }

  return kind === "edit" &&
    (/\b(?:body|title)\s*:/.test(query) || writesText(api))
    ? { kind, judgedForm: "gh issue edit" }
    : kind === undefined
      ? undefined
      : { kind };
}

function classifyGraphql(api: GithubApiRequest): DirectIssueShape | undefined {
  const query = api.fields.get("query")?.value;

  if (query === undefined) {
    return;
  }

  if (/\bmutation\b/.test(query)) {
    return classifyMutation(query, api);
  }

  if (
    (/\bsearch\s*\(/.test(query) && /\bISSUE\b/.test(query)) ||
    /\bissues\s*\(/.test(query)
  ) {
    return { kind: "search" };
  }

  return /\b(?:issue|issueOrPullRequest)\s*\(/.test(query)
    ? { kind: "read" }
    : undefined;
}

function classifyComment(
  api: GithubApiRequest,
  segments: readonly string[],
): DirectIssueShape | undefined {
  const { method } = api;

  if (segments.length !== 1) {
    return;
  }

  if (method === "DELETE") {
    return { kind: "user" };
  }

  return method === "GET"
    ? { kind: "read", option: "--comments" }
    : { kind: "comment", judgedForm: judgeInput(api, "gh issue comment") };
}

function classifyIssueWrite(api: GithubApiRequest): DirectIssueShape {
  const state = api.fields.get("state")?.value;

  return {
    kind: api.method === "PATCH" && state !== undefined && state !== "open"
      ? "close"
      : "edit",
    judgedForm: judgeInput(api, "gh issue edit"),
  };
}

function classifyRest(api: GithubApiRequest): DirectIssueShape | undefined {
  const { endpoint, method } = api;

  if (endpoint === "search/issues") {
    return { kind: "search" };
  }

  const path = readIssueEndpoint(endpoint)?.path;

  if (path === undefined) {
    return;
  }

  const read = method === "GET";

  if (path.length === 0) {
    return read
      ? { kind: "search" }
      : { kind: "create", judgedForm: judgeInput(api, "gh issue create") };
  }

  const [first = "", ...segments] = path;

  if (first === "comments") {
    return classifyComment(api, segments);
  }

  if (first === "events") {
    return;
  }

  const relation = segments.join("/");

  if (relation === "") {
    return read ? { kind: "read" } : classifyIssueWrite(api);
  }

  if (relation === "comments") {
    return read
      ? { kind: "read", option: "--comments" }
      : { kind: "comment", judgedForm: judgeInput(api, "gh issue comment") };
  }

  if (relation === "lock") {
    return { kind: "user" };
  }

  if (relationPaths.has(relation)) {
    return read
      ? { kind: "read", option: relationPaths.get(relation) }
      : { kind: "edit" };
  }

  return relationWritePath.test(relation) && !read
    ? { kind: "edit" }
    : undefined;
}

function readCall(
  words: readonly ShellWord[],
): Omit<DirectIssueCall, "bypass"> | undefined {
  const texts = words.map(readShellText);

  const start = words.findIndex((word, index) => {
    return (
      readShellProgram(word) === "gh" &&
      ["issue", "api", "search"].includes(texts[index + 1] ?? "")
    );
  });

  if (start === -1) {
    return;
  }

  const [, command = "", subcommand = ""] = texts.slice(start);

  if (command === "issue") {
    const kind = issueSubcommands.get(subcommand);

    return kind === undefined
      ? undefined
      : {
          kind,
          label: `gh issue ${subcommand}`,
          option: subcommand === "view" && texts.includes("--comments")
            ? "--comments"
            : undefined,
        };
  }

  if (command === "search") {
    return subcommand === "issues"
      ? { kind: "search", label: "gh search issues" }
      : undefined;
  }

  const api = readApiRequest(words.slice(start + 2));

  if (api === undefined) {
    return;
  }

  if (api.endpoint === "graphql") {
    const shape = classifyGraphql(api);

    return shape === undefined
      ? undefined
      : { ...shape, label: "gh api graphql" };
  }

  const shape = classifyRest(api);

  return shape === undefined ? undefined : { ...shape, label: api.label };
}

function readDirectCall({
  words,
  assignments,
}: ShellCommand): DirectIssueCall | undefined {
  const call = readCall(words);

  if (call === undefined) {
    return;
  }

  const bypass = assignments.find(({ name }) => {
    return name === issueBypassVariable;
  });

  const reason = bypass === undefined ? "" : readShellText(bypass.value).trim();

  return { ...call, bypass: reason === "" ? undefined : reason };
}

/**
 * Lists the direct `gh` calls of `command` reading or writing issues: the
 * `gh issue` subcommands, `gh search issues`, and `gh api` REST or GraphQL
 * requests on issues, each with the escape marker prefixed to it. Reads of issue
 * data no tool command prints, such as timelines, events and reactions, are none.
 *
 * @throws {ShellSyntaxError} When `command` is not valid shell.
 */
export function parseDirectIssueCalls(
  command: string,
): readonly DirectIssueCall[] {
  return parseShell(command).map(readDirectCall).filter(isNotUndefined);
}
