import { parseArgs, type ParseArgsOptionsConfig } from "node:util";

import { isArray } from "@auaust/toolkit";
import { keys, record } from "@auaust/toolkit/object";

import { invocationSeparator } from "#nexus/cli/constants.ts";
import { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
import { describeCommandUsage } from "#nexus/cli/operations/describeCommandUsage.ts";
import { describeOptionFlags } from "#nexus/cli/operations/describeOptionFlags.ts";
import { parseUsageValue } from "#nexus/cli/operations/parseUsageValue.ts";
import { disagreeingRunOption } from "#nexus/cli/utils/disagreeingRunOption.ts";
import { suggestName } from "#nexus/cli/utils/suggestName.ts";
import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";
import type { CommandTokens } from "#nexus/cli/types/CommandTokens.ts";
import type { OptionDeclaration } from "#nexus/cli/types/OptionDeclaration.ts";
import type { ParsingCommandDeclaration } from "#nexus/cli/types/ParsingCommandDeclaration.ts";

const reservedOptions = {
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "V" },
} as const satisfies ParseArgsOptionsConfig;

const negativeNumber = /^-(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/u;

/** @confined */
function indexOptions(
  declaration: ParsingCommandDeclaration,
  options: readonly OptionDeclaration[],
): ReadonlyMap<string, OptionDeclaration> {
  const known = new Map<string, OptionDeclaration>();

  for (const option of options) {
    if (`--${option.name}` === invocationSeparator) {
      throw new TypeError(
        `The ${declaration.name} command declares the ${invocationSeparator} option, which nexus reserves to separate invocations`,
      );
    }

    if (known.has(option.name) || option.name in reservedOptions) {
      throw new TypeError(
        `The ${declaration.name} command declares the --${option.name} option twice, run and reserved options included`,
      );
    }

    known.set(option.name, option);
  }

  return known;
}

type ParseToken = NonNullable<ReturnType<typeof parseArgs>["tokens"]>[number];

function findNegativeArguments(
  args: readonly string[],
  tokens: readonly ParseToken[],
  known: ReadonlyMap<string, OptionDeclaration>,
): ReadonlySet<number> {
  const numbers = new Set<number>();

  for (const token of tokens) {
    if (
      token.kind === "option" &&
      negativeNumber.test(args[token.index] ?? "") &&
      !isDeclaredFlag(known.get(token.name), token)
    ) {
      numbers.add(token.index);
    }
  }

  return numbers;
}

function isDeclaredFlag(
  option: OptionDeclaration | undefined,
  token: Extract<ParseToken, { kind: "option" }>,
): boolean {
  return (
    option !== undefined &&
    !(option.type === "boolean" && token.inlineValue === true)
  );
}

function createParseConfig(
  declaration: ParsingCommandDeclaration,
  known: ReadonlyMap<string, OptionDeclaration>,
): ParseArgsOptionsConfig {
  return {
    help: reservedOptions.help,
    ...(declaration.version !== undefined && {
      version: reservedOptions.version,
    }),
    ...record(
      [...known.values()].map(({ name, type, short }) => {
        return [name, { type, ...(short !== undefined && { short }) }];
      }),
    ),
  };
}

function suggestOption(
  flag: string,
  declaration: ParsingCommandDeclaration,
  known: ReadonlyMap<string, OptionDeclaration>,
): string {
  return flag.startsWith("--")
    ? suggestName(
        flag,
        keys(createParseConfig(declaration, known)).map((name) => {
          return `--${name}`;
        }),
      )
    : "";
}

function describeUnknownOption(
  token: Extract<ParseToken, { kind: "option" }>,
  raw: string,
  declaration: ParsingCommandDeclaration,
  {
    known,
    path,
  }: { known: ReadonlyMap<string, OptionDeclaration>; path: CommandPath },
): string {
  const named = token.rawName.startsWith("--")
    ? declaration.arguments.find((argument) => {
        return argument.name === token.name;
      })
    : undefined;

  if (named !== undefined) {
    return `unknown option '${token.rawName}': '${named.name}' is a positional argument; usage: ${[...path, describeCommandUsage(declaration)].join(" ")}`;
  }

  return token.inlineValue === true
    ? `unknown option '${raw}'`
    : `unknown option '${token.rawName}'${suggestOption(token.rawName, declaration, known)}`;
}

/**
 * Parses one command's tokens in `args`, `--help` and its `--version` included,
 * after which it reads only run options, wherever the request stands; an unknown
 * option, or a missing or invalid value, adds a usage error to `errors`, that
 * of an unknown option named after one of the command's positional arguments
 * printing the command's usage line.
 *
 * @throws {TypeError} When two options, run and reserved ones included, share a
 * name, or one is named after the `--next` separator.
 * @observing
 */
export function parseCommandTokens(
  declaration: ParsingCommandDeclaration,
  {
    options,
    runOptions,
    runValues,
    routing,
    path,
  }: {
    /**
     * The command's own options, layers' included.
     */
    options: readonly OptionDeclaration[];
    /**
     * The options every command of the path accepts.
     */
    runOptions: readonly OptionDeclaration[];
    /**
     * Collects the run options' values across the command path.
     */
    runValues: Map<OptionDeclaration, unknown>;
    /**
     * Whether parsing stops at the first positional argument, a subcommand name,
     * unless an unknown option comes first.
     */
    routing: boolean;
    /**
     * The command's names from the program's name, its own included, leading
     * its usage line.
     */
    path: CommandPath;
  },
  args: readonly string[],
  errors: CommandUsageError[],
): CommandTokens {
  const runs = new Set(runOptions);
  const known = indexOptions(declaration, [...options, ...runOptions]);
  const isGroup = declaration.subcommands.length > 0;
  const given = new Map<OptionDeclaration, unknown>();
  const positionals: string[] = [];
  const spilled: { value: string; option: OptionDeclaration }[] = [];

  let blocked = false;
  let request: CommandTokens["request"];
  let listed: { option: OptionDeclaration; index: number } | undefined;

  const { tokens } = parseArgs({
    args: [...args],
    options: createParseConfig(declaration, known),
    strict: false,
    allowPositionals: true,
    tokens: true,
  });

  const numbers = isGroup
    ? new Set<number>()
    : findNegativeArguments(args, tokens, known);

  let lastNumber: number | undefined;

  for (const token of tokens) {
    if (token.kind === "option-terminator") {
      continue;
    }

    const option = token.kind === "option" ? known.get(token.name) : undefined;

    if (request !== undefined && (option === undefined || !runs.has(option))) {
      continue;
    }

    if (token.kind === "positional") {
      if (routing && !blocked && positionals.length === 0) {
        return {
          candidate: {
            name: token.value,
            args: args.slice(token.index + 1),
          },
          given,
          positionals,
          spilled,
          blocked,
        };
      }

      positionals.push(token.value);

      if (listed?.index === token.index - 1) {
        spilled.push({ value: token.value, option: listed.option });

        listed = { option: listed.option, index: token.index };
      }

      continue;
    }

    listed = undefined;

    if (numbers.has(token.index)) {
      if (lastNumber !== token.index) {
        lastNumber = token.index;
        positionals.push(args[token.index] ?? token.rawName);
      }

      continue;
    }

    if (token.name === "help") {
      request = "help";

      continue;
    }

    if (token.name === "version" && declaration.version !== undefined) {
      request = "version";

      continue;
    }

    if (option === undefined || !isDeclaredFlag(option, token)) {
      const raw = args[token.index] ?? token.rawName;

      errors.push(
        new CommandUsageError(
          describeUnknownOption(token, raw, declaration, { known, path }),
        ),
      );

      // @debt `CommandTokens.blocked` states an unknown option before any command name, yet a group's unknown option after its first positional sets it too
      blocked = isGroup;

      continue;
    }

    const target = runs.has(option) ? runValues : given;

    if (option.type === "boolean") {
      target.set(option, true);

      continue;
    }

    const flags = describeOptionFlags(option);

    if (token.value === undefined) {
      errors.push(new CommandUsageError(`option '${flags}' argument missing`));

      continue;
    }

    const items = parseUsageValue(
      {
        invalid(item) {
          return `option '${flags}' argument '${item}' is invalid.`;
        },
        separator: option.separator,
        choices: option.choices,
        parse: option.parse,
      },
      token.value,
      errors,
    );

    if (items === undefined) {
      continue;
    }

    const previous = target.get(option);

    if (option.list && !token.inlineValue) {
      listed = { option, index: token.index + 1 };
    }

    const value = option.list
      ? [...(option.multiple && isArray(previous) ? previous : []), ...items]
      : items[0];

    if (target === runValues && target.has(option) && previous !== value) {
      errors.push(disagreeingRunOption(flags, value, previous));

      continue;
    }

    target.set(option, value);
  }

  return {
    ...(request !== undefined && { request }),
    given,
    positionals,
    spilled,
    blocked,
  };
}
