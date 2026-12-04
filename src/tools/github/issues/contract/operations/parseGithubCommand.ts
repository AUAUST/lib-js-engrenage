import { posix } from "node:path";

import { isString } from "@auaust/toolkit";

import {
  parseShell,
  readShellLiteral,
  type ShellCommand,
  type ShellWord,
} from "#foundation/shell/index.ts";
import { findGhCommand } from "#tools/github/issues/contract/utils/findGhCommand.ts";
import { readApiRequest } from "#tools/github/issues/contract/utils/readApiRequest.ts";
import { readIssueEndpoint } from "#tools/github/issues/contract/utils/readIssueEndpoint.ts";
import { readIssueNumber } from "#tools/github/issues/contract/utils/readIssueNumber.ts";
import { readRepositoryFlag } from "#tools/github/issues/contract/utils/readRepositoryFlag.ts";
import { readShellFlag } from "#tools/github/issues/contract/utils/readShellFlag.ts";
import type { GithubApiField } from "#tools/github/issues/contract/types/GithubApiField.ts";
import type { GithubBodySource } from "#tools/github/issues/contract/types/GithubBodySource.ts";
import type { GithubWrite } from "#tools/github/issues/contract/types/GithubWrite.ts";

const actions = [
  "create",
  "edit",
  "comment",
] as const satisfies readonly GithubWrite["action"][];

const valueFlags = new Set([
  "--title",
  "-t",
  "--body",
  "-b",
  "--body-file",
  "-F",
  "--repo",
  "-R",
  "--label",
  "-l",
  "--add-label",
  "--remove-label",
  "--assignee",
  "-a",
  "--add-assignee",
  "--remove-assignee",
  "--milestone",
  "-m",
  "--project",
  "-p",
  "--add-project",
  "--remove-project",
  "--template",
  "-T",
]);

const unreadable = { kind: "unreadable" } as const;

type ShellDirectory = string | undefined | typeof unreadable;

function resolvePath(
  path: string,
  directory: ShellDirectory,
): GithubBodySource {
  if (directory === undefined || posix.isAbsolute(path)) {
    return { kind: "file", path };
  }

  return isString(directory)
    ? { kind: "file", path: posix.join(directory, path) }
    : unreadable;
}

function readDirectory(
  command: ShellCommand,
  directory: ShellDirectory,
): ShellDirectory {
  if (readShellLiteral(command.words[0]) !== "cd") {
    return directory;
  }

  const path = command.words.length === 2
    ? readShellLiteral(command.words[1])
    : undefined;

  if (path === undefined || path === "-" || path.startsWith("~")) {
    return unreadable;
  }

  if (posix.isAbsolute(path)) {
    return path;
  }

  return directory === undefined || isString(directory)
    ? posix.join(directory ?? ".", path)
    : unreadable;
}

function isBareCat(command: ShellCommand) {
  return (
    command.words.length === 1 && readShellLiteral(command.words[0]) === "cat"
  );
}

function readHeredoc(command: ShellCommand): GithubBodySource | undefined {
  for (const { operator, target, heredoc } of command.redirects) {
    if (heredoc !== undefined) {
      const text = readShellLiteral(heredoc);

      return text === undefined ? unreadable : { kind: "text", text };
    }

    if (operator === "<<<") {
      const text = readShellLiteral(target);

      return text === undefined ? unreadable : { kind: "text", text };
    }
  }
}

function readStandardInput(
  command: ShellCommand,
  directory: ShellDirectory,
): GithubBodySource {
  const heredoc = readHeredoc(command);

  if (heredoc !== undefined) {
    return heredoc;
  }

  const file = command.redirects.find(({ operator }) => operator === "<");

  if (file !== undefined) {
    const path = readShellLiteral(file.target);

    return path === undefined ? unreadable : resolvePath(path, directory);
  }

  return command.input !== undefined && isBareCat(command.input)
    ? readStandardInput(command.input, directory)
    : unreadable;
}

function readBodyText(word: ShellWord): GithubBodySource {
  if (word.kind === "literal") {
    return { kind: "text", text: word.text };
  }

  const [only, ...others] = word.kind === "substitution" ? word.commands : [];

  if (only === undefined || others.length > 0 || !isBareCat(only)) {
    return unreadable;
  }

  const heredoc = readHeredoc(only);

  return heredoc?.kind === "text" ? heredoc : unreadable;
}

function readBody(
  command: ShellCommand,
  words: readonly ShellWord[],
  directory: ShellDirectory,
): GithubBodySource | undefined {
  const body = readShellFlag(words, ["--body", "-b"], valueFlags);

  if (body !== undefined) {
    return readBodyText(body);
  }

  const file = readShellFlag(words, ["--body-file", "-F"], valueFlags);

  if (file === undefined) {
    const input = readStandardInput(command, directory);

    return input.kind === "text" ? input : undefined;
  }

  const path = readShellLiteral(file);

  if (path === "-") {
    return readStandardInput(command, directory);
  }

  return path === undefined ? unreadable : resolvePath(path, directory);
}

function readIssueWrite(
  command: ShellCommand,
  words: readonly ShellWord[],
  directory: ShellDirectory,
): GithubWrite | undefined {
  const action = actions.find((candidate) => {
    return candidate === readShellLiteral(words[0]);
  });

  if (action === undefined) {
    return;
  }

  const args = words.slice(1);

  const number = action === "create"
    ? undefined
    : readIssueNumber(args, valueFlags);

  return {
    action,
    label: `gh issue ${action}${number === undefined ? "" : ` ${number}`}`,
    number,
    repository: readRepositoryFlag(args, valueFlags),
    title: readShellLiteral(readShellFlag(args, ["--title", "-t"], valueFlags)),
    body: readBody(command, args, directory),
  };
}

function readApiTarget(
  path: readonly string[],
): Pick<GithubWrite, "action" | "number"> | undefined {
  const [first, second, ...rest] = path;

  if (rest.length > 0) {
    return;
  }

  if (first === undefined) {
    return { action: "create" };
  }

  if (first === "comments") {
    return second === undefined ? undefined : { action: "comment" };
  }

  if (!/^\d+$/.test(first)) {
    return;
  }

  const number = Number(first);

  if (second === undefined) {
    return { action: "edit", number };
  }

  return second === "comments" ? { action: "comment", number } : undefined;
}

function readFieldBody(
  command: ShellCommand,
  { value, literal, typed }: GithubApiField,
  directory: ShellDirectory,
): GithubBodySource {
  if (!literal) {
    return unreadable;
  }

  if (!typed || !value.startsWith("@")) {
    return { kind: "text", text: value };
  }

  const path = value.slice(1);

  return path === "-"
    ? readStandardInput(command, directory)
    : resolvePath(path, directory);
}

function readApiWrite(
  command: ShellCommand,
  words: readonly ShellWord[],
  directory: ShellDirectory,
): GithubWrite | undefined {
  const request = readApiRequest(words);

  if (request === undefined || request.method === "GET") {
    return;
  }

  const { fields, label } = request;
  const endpoint = readIssueEndpoint(request.endpoint);

  const target = endpoint === undefined
    ? undefined
    : readApiTarget(endpoint.path);

  const body = fields.get("body");
  const title = fields.get("title");

  if (target === undefined || (body === undefined && title === undefined)) {
    return;
  }

  return {
    ...target,
    label,
    repository: endpoint?.repository,
    title: title?.literal === true ? title.value : undefined,
    body: body === undefined
      ? undefined
      : readFieldBody(command, body, directory),
  };
}

function readWrite(
  command: ShellCommand,
  directory: ShellDirectory,
): GithubWrite | undefined {
  const { words } = command;

  const start = findGhCommand(words, ["issue", "api"]);

  if (start === -1) {
    return;
  }

  const args = words.slice(start + 2);

  return readShellLiteral(words[start + 1]) === "issue"
    ? readIssueWrite(command, args, directory)
    : readApiWrite(command, args, directory);
}

// @debt the hook parses shell, through the shared `foundation/shell` parser, because agents may still write issues through `gh` directly (#207 › Decisions).
export function parseGithubCommand(command: string): readonly GithubWrite[] {
  const writes: GithubWrite[] = [];

  let directory: ShellDirectory;

  for (const shellCommand of parseShell(command)) {
    directory = readDirectory(shellCommand, directory);

    const write = readWrite(shellCommand, directory);

    if (write !== undefined) {
      writes.push(write);
    }
  }

  return writes;
}
