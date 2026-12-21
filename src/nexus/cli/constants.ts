import { freeze } from "@auaust/toolkit/object";

import type { HelpFacts, HelpOption } from "#nexus/cli/types";
import type { Verbosity } from "#nexus/reports";

/**
 * The version of what copies of the library running in one process share: only
 * a change adding optional members keeps it.
 */
export const protocolVersion = 1;

/**
 * The global property holding the process's run contexts, the same in every
 * protocol version.
 */
export const runContextsKey = Symbol.for("@auaust/extendo/run-contexts");

/**
 * The property holding the protocol version of a usage error, the same in
 * every protocol version.
 */
export const usageErrorKey = Symbol.for("@auaust/extendo/usage-error");

/**
 * The bare argument splitting a run into chained invocations.
 */
export const invocationSeparator = "--next";

/**
 * The command nexus adds to every root group, printing the help of the path
 * its arguments name.
 */
export const helpCommandName = "help";

/**
 * What help lists for nexus's `help` command.
 */
export const helpCommandFacts: HelpFacts = freeze({
  description: "print the contract of every command under <path>, the whole program without one",
  aliases: freeze([]),
  arguments: freeze([
    freeze({
      usage: "[path...]",
      description: "the names of a command path",
      optional: true,
      variadic: true,
    }),
  ]),
  options: freeze([]),
  subcommands: freeze([]),
});

/**
 * Flags nexus reserves on every command but a forwarding one, which help lists
 * among the run options.
 */
export const reservedHelpOptions: readonly HelpOption[] = freeze([
  freeze({
    flags: "-h, --help",
    description: "print the contract of every command under the path it follows",
    required: false,
    multiple: false,
    conflicts: freeze([]),
  }),
  freeze({
    flags: invocationSeparator,
    description: `chain another invocation as ${invocationSeparator} <command path> [arguments] [options], run in order in one process; the first failure stops the rest, earlier ones keeping their effects; write --<option>=${invocationSeparator} for the text ${invocationSeparator}`,
    required: false,
    multiple: true,
    conflicts: freeze([]),
  }),
]);

/**
 * What help lists for the version flag of a root command declaring a `version`.
 */
export const versionHelpOption: HelpOption = freeze({
  flags: "-V, --version",
  description: "print the version",
  required: false,
  multiple: false,
  conflicts: freeze([]),
});

/**
 * The verbosity each run option flag sets, by flag name.
 */
export const verbosityFlags = {
  silent: "silent",
  quiet: "important",
  verbose: "info",
  debug: "debug",
} as const satisfies Record<string, Verbosity>;

/**
 * The names a run measures its phases under in the performance timeline.
 */
export const runPhases = {
  startup: "startup",
  routing: "routing",
  sources: "source loading",
  layers: "layer loading",
  validation: "validation",
  action: "action loading",
  execution: "execution",
} as const;

/**
 * Joins a scope and the phase measured behind it in a measure's name.
 */
export const phaseSeparator = ":";
