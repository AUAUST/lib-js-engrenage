import { stripVTControlCharacters } from "node:util";

import { describe, expect, onTestFinished, test, vi } from "vitest";

import {
  command,
  CommandUsageError,
  describeHelp,
  helpEntry,
  listUnconsideredCommands,
  option,
  program,
  resolveInvocation,
  type CommandDeclaration,
  type CommandPath,
  type ProgramDeclaration,
} from "#nexus/cli";
import { runContext } from "#nexus/cli/operations/runContext.ts";
import { createReporter, renderDenseEntry } from "#nexus/reports";
import { createRichPrinter } from "#nexus/reports/adapters/createRichPrinter.ts";
import { createRunScope } from "#tests/utils/createRunScope.ts";

import metalbrain from "#bin/metalbrain";

const scenarios = { agent: vi.fn(), json: vi.fn() };

function createLogs(load: () => Promise<() => void>) {
  const add = command({
    name: "add",
    options: [
      option({
        name: "keywords",
        type: "string",
        placeholder: "terms",
      }),
      async () => {
        return (path: CommandPath) => {
          return [
            option({
              name: path.at(-2) === "friction" ? "tried" : "need",
              type: "string",
              placeholder: "text",
              required: true,
            }),
          ];
        };
      },
    ],
    action: load,
  });

  const tap = command({
    name: "tap",
    aliases: ["t"],
    action: load,
  });

  return command({
    name: "records",
    subcommands: [
      command({ name: "friction", subcommands: [add, tap] }),
      command({ name: "missing", subcommands: [add, tap] }),
      command({ name: "pending", subcommands: [add] }),
    ],
  });
}

async function readContract(declared: ProgramDeclaration, ...args: string[]) {
  const resolution = await resolveInvocation(declared, args);

  if (resolution.kind !== "help") {
    throw new Error(`${args.join(" ")} requests no help`);
  }

  const { contract } = await runContext.run(
    createRunScope(createReporter({ print() {} })),
    () => {
      return describeHelp(declared, resolution, {
        listPlumbing: resolution.runOptions.plumbing === true,
      });
    },
  );

  return contract;
}

async function printHelp(
  declared: ProgramDeclaration,
  ...args: string[]
): Promise<string> {
  const contract = await readContract(declared, ...args);

  return renderDenseEntry(helpEntry(contract)).join("\n");
}

async function printHumanHelp(
  declared: ProgramDeclaration,
  ...args: string[]
): Promise<string> {
  const contract = await readContract(declared, ...args);

  const { isTTY, columns } = process.stdout;

  Object.assign(process.stdout, { isTTY: true, columns: 60 });

  const write = vi.spyOn(process.stdout, "write").mockImplementation(() => {
    return true;
  });

  onTestFinished(() => {
    Object.assign(process.stdout, { isTTY, columns });
    write.mockRestore();
  });

  createRichPrinter().print(helpEntry(contract), "log");

  return stripVTControlCharacters(
    write.mock.calls.map(([chunk]) => String(chunk)).join(""),
  );
}

function resolve(root: CommandDeclaration, ...args: string[]) {
  return resolveInvocation(program({ root, scenarios }), args);
}

describe("describeHelp", () => {
  test("lists each declaration once with every path mounting it, sibling groups folded and loaded options under their paths, loading no action", async () => {
    const load = vi.fn<() => Promise<() => void>>();

    const help = await printHelp(
      program({ root: createLogs(load), scenarios }),
      "help",
    );

    expect(help).toContain("{friction,missing,pending} <command>");
    expect(help).toContain("{friction,missing} tap (aliases: t)");

    expect(help).toMatch(
      /^\{friction,missing,pending\} add \[options\]\n {2}--keywords <terms>\n {2}friction add: *\n {4}--tried <text> +\(required\)\n {2}\{missing,pending\} add: *\n {4}--need <text> +\(required\)$/mu,
    );

    expect(help).toContain(
      "--output <scenario>  print for the output scenario <scenario> instead of the detected one (choices: agent, json)",
    );

    expect(help).toMatch(/^help \[path\.\.\.\]/mu);
    expect(load).not.toHaveBeenCalled();
  });

  test("renders the help of a path as its --help does, through aliases", async () => {
    const declared = program({ root: createLogs(vi.fn()), scenarios });

    const help = await printHelp(declared, "help", "friction", "t");

    expect(help).toBe(await printHelp(declared, "friction", "tap", "--help"));
    expect(help).toMatch(/^friction tap \(aliases: t\)$/mu);
    expect(help).not.toContain("add");
  });

  test("states each log's own fields under the shared add of metalbrain", async () => {
    const help = await printHelp(program({ root: metalbrain }), "help");

    expect(help).toContain(
      "{friction,discarded,pending,missing,instruction-lapse} <command>",
    );

    expect(help).toMatch(/^ {2}friction add:\n {4}--subject <text>/mu);

    expect(help).toMatch(
      /^\{friction,discarded,pending,missing,instruction-lapse\} add \[options\] {2}Add an entry and print its ID\.\n {2}consider .*\n {2}--keywords .*\n {2}friction add:/mu,
    );

    expect(help).toMatch(
      /^ {2}--next +chain another invocation as --next <command path> \[arguments\] \[options\]/mu,
    );

    expect(help).toMatch(
      /^ {2}missing add:\n(?: {4}.*\n)*? {4}--instead <text>/mu,
    );
  });

  test("prints a person a tree per command, its arguments and options as fields and its run options folded", async () => {
    const help = await printHumanHelp(
      program({ root: createLogs(vi.fn()), scenarios }),
      "friction",
      "add",
      "--help",
    );

    expect(help).toBe(
      [
        "",
        "  friction add ",
        "  │",
        "  │ records friction add [options]",
        "  │",
        "  ├ options ",
        "  │   --keywords terms",
        "  │   --tried text      required",
        "  │",
        "  └ run options ",
        "      --silent --quiet --verbose --debug --output --timings",
        "      --plumbing --help --next full contract: records --help",
        "",
      ].join("\n"),
    );
  });

  test("lists the run options in full with the usage legend at the program's root", async () => {
    const help = await printHumanHelp(
      program({ root: createLogs(vi.fn()), scenarios }),
      "--help",
    );

    expect(help).toMatch(
      /^ {2}records \n {2}│\n {2}│ records <command>\n {2}│\n {2}├ commands \n {2}│ {3}friction, missing, pending, help\n {2}│\n {2}└ run options \n {6}--silent +print nothing/mu,
    );

    expect(help).toMatch(
      /^ {6}Usage: records \[run options\] <command path>(?:\n {6}| )\[arguments\]/mu,
    );
  });

  test("leaves plumbing out unless --plumbing asks for it, and lists it under its own path", async () => {
    const declared = program({ root: metalbrain });

    const listed = await readContract(declared, "--help");

    expect(
      listed.listings.flatMap(({ paths }) => paths).map(([name]) => name),
    ).not.toContain("hook");

    const all = await printHelp(declared, "--help", "--plumbing");

    expect(all).toMatch(
      /^hook <command> +Run the metalbrain agent hooks.* {2}\(never chains, nor does any command below it\)$/mu,
    );

    expect(await printHelp(declared, "hook", "claude", "--help")).toMatch(
      /^hook claude Stop \[check\]/mu,
    );
  });

  test("states when to consider a command, and reports a command that is not plumbing without it", async () => {
    const declared = program({
      root: command({
        name: "tools",
        subcommands: [
          command({
            name: "build",
            consider: "Before releasing.",
            action: vi.fn(),
          }),
          command({ name: "clean", action: vi.fn() }),
          command({
            name: "hook",
            plumbing: true,
            subcommands: [command({ name: "run", action: vi.fn() })],
          }),
        ],
      }),
      scenarios,
    });

    expect(await printHelp(declared, "build", "--help")).toMatch(
      /^build\n {2}consider +Before releasing\.$/mu,
    );

    expect(
      listUnconsideredCommands(
        await readContract(declared, "--help", "--plumbing"),
      ),
    ).toStrictEqual([["clean"]]);
  });

  test("states the separator of an argument and an option", async () => {
    const help = await printHelp(program({ root: metalbrain }), "help");

    expect(help).toMatch(
      /^ {2}<ids\.\.\.> +the entries' IDs \(separated by ","\)$/mu,
    );

    expect(help).toMatch(
      /^ {2}--keywords <keywords> +.*\(repeatable; separated by ","\)$/mu,
    );
  });
});

describe("resolveInvocation", () => {
  test("fails on an unknown command, suggesting the closest name", async () => {
    const logs = createLogs(vi.fn());

    await expect(resolve(logs, "help", "frction")).resolves.toMatchObject({
      kind: "failure",
      errors: [
        new CommandUsageError(
          "unknown command 'frction'\n(Did you mean friction?)",
        ),
      ],
    });

    await expect(resolve(logs, "missing", "ta")).resolves.toMatchObject({
      kind: "failure",
      errors: [new CommandUsageError("unknown command 'ta'")],
    });
  });

  test("fails on an unknown option, suggesting the closest flag", async () => {
    await expect(
      resolve(createLogs(vi.fn()), "friction", "add", "--tried", "x", "--trie"),
    ).resolves.toMatchObject({
      kind: "failure",
      errors: [
        new CommandUsageError(
          "unknown option '--trie'\n(Did you mean --tried?)",
        ),
      ],
    });
  });

  test("lists a command whose options layer fails, apart from its error", async () => {
    const root = command({
      name: "program",
      subcommands: [
        command({
          name: "x",
          options: [
            option({ name: "kept", type: "boolean" }),
            () => {
              return Promise.reject(new Error("unreadable"));
            },
          ],
          action: vi.fn(),
        }),
      ],
    });

    const { contract, failures } = await describeHelp(program({ root }), {
      path: [],
      declaration: root,
    });

    expect(renderDenseEntry(helpEntry(contract)).join("\n")).toMatch(
      /^x \[options\]\n {2}--kept$/mu,
    );

    expect(failures).toMatchObject([
      {
        message: "The options of 'program x' failed to load",
        cause: { message: "unreadable" },
      },
    ]);
  });

  test("reserves the help command", () => {
    expect(() => {
      return program({
        root: command({
          name: "program",
          subcommands: [command({ name: "help", action: vi.fn() })],
        }),
      });
    }).toThrow(TypeError);
  });
});
