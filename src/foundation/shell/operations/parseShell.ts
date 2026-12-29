import { createRequire } from "node:module";

import { once } from "@auaust/toolkit";

import { createShellReader } from "#foundation/shell/factories/createShellReader.ts";
import { readDialectError } from "#foundation/shell/utils/readDialectError.ts";
import { readParseError } from "#foundation/shell/utils/readParseError.ts";
import type { ShellCommand, ShellParser } from "#foundation/shell/types";

function requireParser(): ShellParser {
  // @debt `createRequire` returns `any`: the annotation trusts `sh-syntax/sync` to match its own declarations.
  return createRequire(import.meta.url)("sh-syntax/sync") as ShellParser;
}

const loadParser = once(requireParser);

/**
 * Lists every simple command the Bash `source` runs, in source order, each command
 * nested in a substitution following the command holding it. A `for` loop over
 * literal words lists its body once per word, the loop variable read as that word.
 *
 * @throws {ShellSyntaxError} `source` is no valid Bash, asking for POSIX sh when
 * it uses another shell's feature.
 */
export function parseShell(source: string): readonly ShellCommand[] {
  const loaded = loadParser();
  const { parse, ParseError, ShSyntaxError, ErrorCode, LangVariant } = loaded;

  let file;

  try {
    file = parse(source, { variant: LangVariant.LangBash });
  } catch (error) {
    if (error instanceof ParseError) {
      throw readParseError(source, error, loaded.createSourceIndex);
    }

    if (error instanceof ShSyntaxError && error.code === ErrorCode.Language) {
      throw readDialectError(source, error.message);
    }

    throw error;
  }

  const commands: ShellCommand[] = [];

  createShellReader(source, file, loaded).readStatements(
    file.stmts,
    commands,
    [],
  );

  return commands;
}
