import { map, some } from "@auaust/toolkit/array";
import { split, startsWith } from "@auaust/toolkit/string";

import {
  parseShell,
  readShellProgram,
  readShellText,
  type ShellCommand,
} from "#foundation/shell";

const assignmentPattern = /^[A-Za-z_]\w*=/;

const hooksPathPattern = /^core\.hookspath(?:=|$)/i;

const noVerifyPattern = /^--no-veri(?:fy?)?$/;

const shortValueFlags = new Set(["m", "F", "C", "c", "t"]);

const attachedValueFlags = new Set(["u", "S"]);

const longValueFlags = new Set([
  "--message",
  "--file",
  "--reuse-message",
  "--reedit-message",
  "--fixup",
  "--squash",
  "--author",
  "--date",
  "--template",
  "--cleanup",
  "--pathspec-from-file",
]);

const globalValueFlags = new Set([
  "-C",
  "--git-dir",
  "--work-tree",
  "--namespace",
  "--exec-path",
  "--super-prefix",
  "--config-env",
]);

function findEnvironmentBypass(assignment: string) {
  const [name = "", value = ""] = split(assignment, /=(.*)/s);

  if (name === "LEFTHOOK_EXCLUDE") {
    return assignment;
  }

  return name === "LEFTHOOK" && (value === "0" || value === "false")
    ? assignment
    : undefined;
}

/**
 * Reads the option of `git commit` or the short ones grouped in `arg`: whether
 * they skip the hooks, and whether the next argument is their value.
 */
function readCommitOption(arg: string) {
  if (startsWith(arg, "--")) {
    return {
      skipsHooks: noVerifyPattern.test(arg),
      takesNext: longValueFlags.has(arg),
    };
  }

  const flags = /^-(?<flags>[A-Za-z]+)$/.exec(arg)?.groups?.flags ?? "";

  for (const [position, flag] of [...flags].entries()) {
    if (flag === "n") {
      return { skipsHooks: true, takesNext: false };
    }

    if (attachedValueFlags.has(flag)) {
      break;
    }

    if (shortValueFlags.has(flag)) {
      return { skipsHooks: false, takesNext: position === flags.length - 1 };
    }
  }

  return { skipsHooks: false, takesNext: false };
}

function findCommitBypass(args: readonly string[]) {
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];

    if (arg === "--") {
      return;
    }

    const { skipsHooks, takesNext } = readCommitOption(arg);

    if (skipsHooks) {
      return `git commit ${arg}`;
    }

    if (takesNext) {
      index++;
    }
  }
}

function findGitBypass(words: readonly string[]) {
  let index = 1;

  while (index < words.length && startsWith(words[index], "-")) {
    const flag = words[index];

    if (flag === "-c" || startsWith(flag, "-c")) {
      const value = flag === "-c" ? words[index + 1] : flag.slice(2);

      if (hooksPathPattern.test(value ?? "")) {
        return `git -c ${value}`;
      }
    }

    index += flag === "-c" || globalValueFlags.has(flag) ? 2 : 1;
  }

  const subcommand = words[index];
  const args = words.slice(index + 1);

  if (subcommand === "commit") {
    return findCommitBypass(args);
  }

  if (
    subcommand === "config" &&
    !some(args, (arg) => startsWith(arg, "--get")) &&
    some(args, (arg) => hooksPathPattern.test(arg))
  ) {
    return "git config core.hooksPath";
  }
}

function findCommandBypass({ assignments, words: shellWords }: ShellCommand) {
  for (const { name, value } of assignments) {
    const bypass = findEnvironmentBypass(`${name}=${readShellText(value)}`);

    if (bypass !== undefined) {
      return bypass;
    }
  }

  const words = map(shellWords, readShellText);

  let index = 0;

  while (index < words.length) {
    const word = words[index];

    if (word === "export" || word === "env") {
      index++;

      continue;
    }

    if (!assignmentPattern.test(word)) {
      break;
    }

    const bypass = findEnvironmentBypass(word);

    if (bypass !== undefined) {
      return bypass;
    }

    index++;
  }

  if (readShellProgram(shellWords[index]) === "git") {
    return findGitBypass(words.slice(index));
  }
}

// @debt commands run through a wrapper (`bash -c`, `sh -c`, `eval`, `command`, `sudo`, `xargs`, `exec`) are not followed, so `bash -c 'git commit -n'` passes; `parseShell` could parse the literal script of `-c` and `eval`
export function findHookBypass(command: string) {
  for (const shellCommand of parseShell(command)) {
    const bypass = findCommandBypass(shellCommand);

    if (bypass !== undefined) {
      return bypass;
    }
  }
}
