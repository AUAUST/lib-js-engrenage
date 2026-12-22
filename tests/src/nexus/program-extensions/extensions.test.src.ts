import { afterEach, describe, expect, test, vi } from "vitest";

import {
  annotation,
  argument,
  command,
  commandMount,
  commandSource,
  CommandUsageError,
  defaultExtensions,
  extension,
  getRunContext,
  helpNotes,
  option,
  program,
  runProgram,
  version,
  type ExtensionDeclaration,
  type SubcommandListing,
} from "#nexus/defaults";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";

const leaf = command({ name: "leaf", action: vi.fn() });

async function print(
  root: ReturnType<typeof command>,
  extensions: readonly ExtensionDeclaration[] | undefined,
  ...args: string[]
): Promise<string> {
  const reporter = createTestReporter();

  await runProgram(program({ root }), {
    argv: ["node", root.name, ...args],
    output: reporter.output,
    ...(extensions !== undefined && { extensions }),
  });

  return reporter.messages.map(({ text }) => text).join("\n");
}

afterEach(() => {
  process.exitCode = undefined;
});

describe("program extensions", () => {
  test("without them, --help, -h and --version are unknown and help is a command", async () => {
    const action = vi.fn();

    const root = command({
      name: "cli",
      subcommands: [leaf, command({ name: "help", action })],
    });

    for (const flag of ["--help", "-h", "--version"]) {
      expect(await print(root, [], flag)).toContain(`unknown option '${flag}'`);
    }

    await print(root, [], "help");

    expect(action).toHaveBeenCalledOnce();
  });

  test("answers for a mounted program's command, on its option and command", async () => {
    const mounted = program({
      root: command({ name: "tool", subcommands: [leaf] }),
    });

    const root = command({
      name: "cli",
      subcommands: [
        commandMount({
          name: "tool",
          origin: "tool.ts",
          load: () => Promise.resolve(mounted.root),
        }),
      ],
    });

    const help = await print(root, undefined, "tool", "leaf", "--help");

    expect(help).toContain("Usage: cli ");
    expect(help).toContain("tool leaf");
    expect(await print(root, undefined, "help", "tool", "leaf")).toBe(help);
  });

  test("prints the version it is given, listed after the separator", async () => {
    const extensions = [...defaultExtensions, version("1.2.3")];
    const root = command({ name: "cli", subcommands: [leaf] });

    expect(await print(root, extensions, "-V")).toBe("1.2.3");

    expect(await print(root, extensions, "--help")).toMatch(
      /--help[\s\S]*--next[\s\S]*--version/u,
    );
  });

  test("fails naming the extension and the command declaring one option", async () => {
    const root = command({
      name: "cli",
      options: [option({ name: "help", type: "boolean" })],
      action: vi.fn(),
    });

    expect(await print(root, undefined)).toContain(
      "The cli command and the help extension both declare the --help option",
    );
  });

  test("fails naming both extensions declaring one option", async () => {
    const root = command({ name: "cli", action: vi.fn() });

    const other = extension({
      name: "other",
      options: option({ name: "help", type: "boolean" }),
    });

    expect(await print(root, [...defaultExtensions, other])).toContain(
      "The help extension and the other extension both declare the --help option",
    );
  });

  test("fails naming the program and the extension declaring one command", async () => {
    const root = command({
      name: "cli",
      subcommands: [leaf, command({ name: "help", action: vi.fn() })],
    });

    expect(await print(root, undefined, "leaf")).toContain(
      "The cli program and the help extension both declare the help command",
    );
  });

  test("fails naming both extensions declaring one command", async () => {
    const root = command({ name: "cli", subcommands: [leaf] });

    const other = extension({
      name: "other",
      commands: command({ name: "help", action: vi.fn() }),
    });

    expect(await print(root, [...defaultExtensions, other], "leaf")).toContain(
      "The help extension and the other extension both declare the help command",
    );
  });

  test("keeps its command over a shadowable source's, conflicting with any other's", async () => {
    const action = vi.fn();

    function createRoot(shadowable: boolean) {
      return command({
        name: "cli",
        subcommands: [
          commandSource({
            label: "scripts",
            commands: () => {
              return [leaf, command({ name: "help", action })];
            },
            shadowable,
          }),
        ],
      });
    }

    const listed = await print(createRoot(true), undefined, "--help");

    expect(listed).toContain("commands  leaf, help");
    expect(await print(createRoot(true), undefined, "help")).toBe(listed);
    expect(action).not.toHaveBeenCalled();

    expect(await print(createRoot(false), undefined, "--help")).toContain(
      "The 'help' command in 'cli' comes from both the help extension loader and the scripts loader",
    );
  });

  test("runs a command annotated for an absent extension", async () => {
    const action = vi.fn();

    const root = command({
      name: "cli",
      annotations: [
        helpNotes({ consider: "Never." }),
        {
          extension: "absent",
          data: { any: 1 },
        },
      ],
      action,
    });

    await print(root, []);

    expect(action).toHaveBeenCalledOnce();
  });

  test("replaces help through public names, its annotations typed", async () => {
    const notes = annotation<{ readonly example: string }>("examples");

    const examples = extension({
      name: "examples",
      options: option({
        name: "help",
        type: "string",
        placeholder: "style",
        choices: ["short", "long"],
      }),
      commands: command({
        name: "help",
        arguments: [argument({ name: "name" })],
        async action(name) {
          const { reporter, run } = getRunContext();

          if (run.program?.root.kind === "parsing") {
            throw await run.program.reject(run.program.root, name, {
              path: [run.program.root.name],
            });
          }

          reporter.log("no group");
        },
      }),
      takeOver: {
        options: ["help"],
        answersFailure: ({ unnamed }) => unnamed,
        async engine({ path, commands }) {
          const { reporter, run } = getRunContext();
          const reached = commands.at(-1);

          if (run.program === undefined || reached?.kind !== "parsing") {
            throw new CommandUsageError("no help");
          }

          const listing: SubcommandListing = await run.program.list(reached, [
            run.program.root.name,
            ...path,
          ]);

          reporter.log(
            [
              String(run.program.values.help),
              ...listing.commands.map((each) => {
                return `${each.name}: ${notes.read(each).example ?? "none"}`;
              }),
            ].join("; "),
          );
        },
      },
    });

    const root = command({
      name: "cli",
      subcommands: [
        command({
          name: "leaf",
          annotations: [notes.write({ example: "cli leaf" })],
          action: vi.fn(),
        }),
      ],
    });

    expect(await print(root, [examples], "--help", "short")).toBe(
      "short; leaf: cli leaf; help: none",
    );

    expect(await print(root, [examples])).toBe(
      "undefined; leaf: cli leaf; help: none\nno command given",
    );

    expect(await print(root, [examples], "help", "laef")).toContain(
      "unknown command 'laef'",
    );
  });
});
