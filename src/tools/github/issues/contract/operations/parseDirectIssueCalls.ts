import {
  parseShell,
  type ShellCommand,
  type ShellWord,
} from "#foundation/shell/index";
import { issueBypassVariable } from "#tools/github/issues/contract/constants";
import type { DirectIssueCall } from "#tools/github/issues/contract/types/DirectIssueCall";

type DirectIssueShape = Omit<DirectIssueCall, "bypass" | "label">;

interface ApiCall {
  readonly endpoint: string;
  readonly method: string;
  readonly fields: ReadonlyMap<string, string>;
  /**
   * Whether `--input` sends a request body the parser does not read.
   */
  readonly input: boolean;
}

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

const apiValueFlags = new Set([
  "-X",
  "--method",
  "-f",
  "--raw-field",
  "-F",
  "--field",
  "-H",
  "--header",
  "--input",
  "-q",
  "--jq",
  "-t",
  "--template",
  "--hostname",
  "--cache",
  "-p",
  "--preview",
]);

const fieldFlags = new Set(["-f", "--raw-field", "-F", "--field"]);

const issuePath = /^repos\/[^/]+\/[^/]+\/issues(?:\/(.+))?$/;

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

function readText(word: ShellWord | undefined): string {
  if (word === undefined) {
    return "";
  }

  return word.kind === "literal" ? word.text : word.source;
}

function readApiCall(words: readonly ShellWord[]): ApiCall | undefined {
  const fields = new Map<string, string>();

  let endpoint: string | undefined;
  let method: string | undefined;
  let input = false;

  for (let index = 0; index < words.length; index++) {
    const text = readText(words[index]);
    const equals = text.startsWith("--") ? text.indexOf("=") : -1;
    const flag = equals === -1 ? text : text.slice(0, equals);

    if (!apiValueFlags.has(flag)) {
      if (!text.startsWith("-")) {
        endpoint ??= text;
      }

      continue;
    }

    const value = equals === -1
      ? readText(words[++index])
      : text.slice(equals + 1);

    if (flag === "-X" || flag === "--method") {
      method = value.toUpperCase();
    } else if (fieldFlags.has(flag)) {
      const [name = "", ...rest] = value.split("=");

      fields.set(name, rest.join("="));
    } else if (flag === "--input") {
      input = true;
    }
  }

  if (endpoint !== undefined) {
    return {
      endpoint: endpoint.replace(/^\//, "").replace(/\?.*$/s, ""),
      method: method ?? (fields.size > 0 || input ? "POST" : "GET"),
      fields,
      input,
    };
  }
}

function writesText({ fields, input }: ApiCall): boolean {
  return input || fields.has("body") || fields.has("title");
}

function classifyMutation(
  query: string,
  api: ApiCall,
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

function classifyGraphql(api: ApiCall): DirectIssueShape | undefined {
  const query = api.fields.get("query");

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
  method: string,
  segments: readonly string[],
): DirectIssueShape | undefined {
  if (segments.length !== 1) {
    return;
  }

  if (method === "DELETE") {
    return { kind: "user" };
  }

  return method === "GET"
    ? { kind: "read", option: "--comments" }
    : { kind: "comment", judgedForm: "gh issue comment" };
}

function classifyIssueWrite(api: ApiCall): DirectIssueShape {
  const state = api.fields.get("state");

  return {
    kind: api.method === "PATCH" && state !== undefined && state !== "open"
      ? "close"
      : "edit",
    judgedForm: writesText(api) ? "gh issue edit" : undefined,
  };
}

function classifyRest(api: ApiCall): DirectIssueShape | undefined {
  const { endpoint, method } = api;

  if (endpoint === "search/issues") {
    return { kind: "search" };
  }

  const match = issuePath.exec(endpoint);

  if (match === null) {
    return;
  }

  const read = method === "GET";
  const path = match[1];

  if (path === undefined) {
    return read
      ? { kind: "search" }
      : {
          kind: "create",
          judgedForm: writesText(api) ? "gh issue create" : undefined,
        };
  }

  const [first = "", ...segments] = path.split("/");

  if (first === "comments") {
    return classifyComment(method, segments);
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
      : { kind: "comment", judgedForm: "gh issue comment" };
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
  const texts = words.map(readText);

  const start = texts.findIndex((text, index) => {
    return (
      text.split("/").pop() === "gh" &&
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

  const api = readApiCall(words.slice(start + 2));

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

  return shape === undefined
    ? undefined
    : {
        ...shape,
        label: `gh api ${api.method === "GET" ? "" : `-X ${api.method} `}${api.endpoint}`,
      };
}

function collectCalls(
  commands: readonly ShellCommand[],
  calls: DirectIssueCall[],
): void {
  for (const { words, assignments } of commands) {
    for (const word of [...assignments.map(({ value }) => value), ...words]) {
      if (word.kind === "substitution") {
        collectCalls(word.commands, calls);
      }
    }

    const call = readCall(words);

    if (call === undefined) {
      continue;
    }

    const bypass = assignments.find(({ name }) => {
      return name === issueBypassVariable;
    });

    const reason = bypass === undefined ? "" : readText(bypass.value).trim();

    calls.push({ ...call, bypass: reason === "" ? undefined : reason });
  }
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
  const calls: DirectIssueCall[] = [];

  collectCalls(parseShell(command), calls);

  return calls;
}
