import {
  parseShell,
  readShellLiteral,
  readShellProgram,
  readShellText,
  ShellSyntaxError,
  type ShellCommand,
  type ShellWord,
} from "#foundation/shell";

const pnpmRunners = new Set(["exec", "run"]);

// @debt pnpm's options taking a separate value are listed by hand, so one missing here reads its value as the binary
const pnpmValueOptions = new Set([
  "-C",
  "--dir",
  "-F",
  "--filter",
  "--filter-prod",
  "--loglevel",
  "--reporter",
  "--workspace-concurrency",
  "--test-pattern",
  "--changed-files-ignore-pattern",
]);

function findWordTrap(word: ShellWord) {
  if (word.kind === "expansion" && word.source.startsWith("=")) {
    return `zsh expands the word \`${word.source}\`, starting with \`=\`, as a command path: quote it or reword it`;
  }
}

function findSedTrap(args: readonly ShellWord[]) {
  for (const [index, arg] of args.entries()) {
    const text = readShellLiteral(arg);

    if (text === "--") {
      return;
    }

    if (text === undefined || !/^-[A-Za-z]*i$/.test(text)) {
      continue;
    }

    const next = args[index + 1];

    if (next === undefined || readShellLiteral(next) !== "") {
      return "BSD `sed` reads the word after `-i` as the backup suffix: write `sed -i '' …`";
    }

    return;
  }
}

const patternSignallers = new Set(["killall", "pkill"]);

const killValueOptions = new Set(["-n", "-s"]);

const killListOptions = new Set(["-L", "-l"]);

function findKillOperandsStart(args: readonly ShellWord[]) {
  const option = readShellLiteral(args[0]);

  if (option !== undefined && killListOptions.has(option)) {
    return;
  }

  const start = (
    option === undefined || !option.startsWith("-") || option === "--"
  )
    ? 0
    : killValueOptions.has(option)
      ? 2
      : 1;

  return readShellLiteral(args[start]) === "--" ? start + 1 : start;
}

function isSingleProcess(word: ShellWord) {
  if (word.kind === "expansion") {
    return true;
  }

  return /^(?:[1-9]\d*|%.+)$/.test(readShellLiteral(word) ?? "");
}

function findKillTrap(args: readonly ShellWord[]) {
  const start = findKillOperandsStart(args);

  if (start === undefined) {
    return;
  }

  const target = args.slice(start).find((word) => {
    return !isSingleProcess(word);
  });

  if (target === undefined) {
    return;
  }

  const source = readShellText(target);

  return `\`kill ${source}\` may signal processes you did not start, apps included: name each process by its PID, such as \`$!\`, or let the tool's timeout end a hung command`;
}

function skipPnpmOptions(args: readonly ShellWord[], start: number) {
  let index = start;
  let text = readShellLiteral(args[index]);

  while (text?.startsWith("-") === true) {
    index += pnpmValueOptions.has(text) ? 2 : 1;
    text = readShellLiteral(args[index]);
  }

  return index;
}

function readPnpmBinary(args: readonly ShellWord[]) {
  const first = skipPnpmOptions(args, 0);

  const start = pnpmRunners.has(readShellLiteral(args[first]) ?? "")
    ? skipPnpmOptions(args, first + 1)
    : first;

  return { name: readShellLiteral(args[start]), args: args.slice(start + 1) };
}

function isEslintFix({ name, args }: ReturnType<typeof readPnpmBinary>) {
  const [command, ...files] = args;

  return (
    name === "engrenage" &&
    readShellLiteral(command) === "eslint:fix" &&
    files.every((arg) => {
      return readShellLiteral(arg)?.startsWith("-");
    })
  );
}

function findMetalbrainTrap(args: readonly ShellWord[]) {
  for (const arg of args) {
    if (arg.kind !== "literal") {
      return `the shell expands \`${arg.source}\` before metalbrain reads it, running any command it holds: pass metalbrain text arguments in single quotes, writing \`'\\''\` for a single quote inside`;
    }
  }
}

function findCommandTrap({ words }: ShellCommand) {
  for (const word of words) {
    const trap = findWordTrap(word);

    if (trap !== undefined) {
      return trap;
    }
  }

  const [name, ...args] = words;
  const program = readShellProgram(name);

  if (program === "timeout") {
    return "macOS has no `timeout`: use the tool's own timeout, such as the Bash tool's `timeout` parameter";
  }

  if (program === "npx" || program === "npm") {
    return `the project runs its tools through pnpm, never \`${program}\`: run a binary as \`pnpm exec <bin>\` and a script as \`pnpm <script>\``;
  }

  if (program !== undefined && patternSignallers.has(program)) {
    return `\`${program}\` signals every process of yours its pattern matches, apps included, and BSD \`pkill\` reads options after the pattern as more patterns: signal only a process you started, with \`kill <pid>\`, or let the tool's timeout end a hung command`;
  }

  if (program === "kill") {
    return findKillTrap(args);
  }

  if (program === "sed") {
    return findSedTrap(args);
  }

  if (program === "metalbrain") {
    return findMetalbrainTrap(args);
  }

  if (program !== "pnpm") {
    return;
  }

  const binary = readPnpmBinary(args);

  if (binary.name === "metalbrain") {
    return findMetalbrainTrap(binary.args);
  }

  if (isEslintFix(binary)) {
    return "`pnpm engrenage eslint:fix` without files lints the whole project: name the files to lint";
  }
}

/**
 * Finds the first shell trap the Bash `command` falls into under zsh on macOS,
 * `npx` and `npm`, a `metalbrain` argument the shell expands and a signal
 * reaching processes beyond one PID included, returning its fix, or `undefined`
 * when it falls into none or is no valid Bash.
 */
export function findShellTrap(command: string) {
  let commands;

  try {
    commands = parseShell(command);
  } catch (error) {
    if (error instanceof ShellSyntaxError) {
      return;
    }

    throw error;
  }

  for (const shellCommand of commands) {
    const trap = findCommandTrap(shellCommand);

    if (trap !== undefined) {
      return trap;
    }
  }
}
