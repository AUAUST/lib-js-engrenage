import {
  readShellLiteral,
  readShellText,
  type ShellWord,
} from "#foundation/shell/index.ts";
import { readAttachedValue } from "#tools/github/issues/contract/utils/readAttachedValue.ts";
import type { GithubApiField } from "#tools/github/issues/contract/types/GithubApiField.ts";
import type { GithubApiRequest } from "#tools/github/issues/contract/types/GithubApiRequest.ts";

const valueFlags = new Set([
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

const rawFieldFlags = new Set(["-f", "--raw-field"]);

const typedFieldFlags = new Set(["-F", "--field"]);

function readAttachedFlag(text: string): readonly [string, string] | undefined {
  for (const flag of valueFlags) {
    const value = readAttachedValue(text, flag);

    if (value !== undefined) {
      return [flag, value];
    }
  }
}

function readField(
  value: string,
  literal: boolean,
  typed: boolean,
): readonly [string, GithubApiField] {
  const equals = value.indexOf("=");

  return equals === -1
    ? [
        value,
        {
          value: "",
          literal,
          typed,
        },
      ]
    : [
        value.slice(0, equals),
        {
          value: value.slice(equals + 1),
          literal,
          typed,
        },
      ];
}

/**
 * Reads the request of a `gh api` call from the words following `gh api`.
 */
export function readApiRequest(
  words: readonly ShellWord[],
): GithubApiRequest | undefined {
  const fields = new Map<string, GithubApiField>();

  let endpoint: string | undefined;
  let method: string | undefined;
  let input = false;

  for (let index = 0; index < words.length; index++) {
    const word = words[index];
    const text = readShellText(word);
    const attached = readAttachedFlag(text);
    const flag = attached?.[0] ?? text;

    if (!valueFlags.has(flag)) {
      if (!text.startsWith("-")) {
        endpoint ??= text;
      }

      continue;
    }

    const valueWord = attached === undefined ? words[++index] : word;
    const literal = readShellLiteral(valueWord) !== undefined;

    const value = (
      attached?.[1] ?? (valueWord === undefined ? "" : readShellText(valueWord))
    );

    if (flag === "-X" || flag === "--method") {
      method = value.toUpperCase();
    } else if (rawFieldFlags.has(flag) || typedFieldFlags.has(flag)) {
      fields.set(...readField(value, literal, typedFieldFlags.has(flag)));
    } else if (flag === "--input") {
      input = true;
    }
  }

  if (endpoint === undefined) {
    return;
  }

  const path = endpoint.replace(/^\//, "").replace(/\?.*$/s, "");
  const resolved = method ?? (fields.size > 0 || input ? "POST" : "GET");

  return {
    endpoint: path,
    method: resolved,
    fields,
    input,
    label: `gh api ${resolved === "GET" ? "" : `-X ${resolved} `}${path}`,
  };
}
