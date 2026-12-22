import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { object, parse, string } from "valibot";
import { expect, test } from "vitest";

import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getExecutable } from "#tests/helpers/getExecutable.ts";

const hookCore = "#metalbrain/runtimes/hooks";

const followedAliases = [
  "#bin/metalbrain",
  hookCore,
  "#metalbrain/runtimes/constants",
];

const followedLoads = ["#bin/metalbrain/hook"];

const allowedPrefixes = [
  "node:",
  "#workflows/cli",
  "#nexus/cli",
  "#nexus/defaults/launch",
  "#nexus/program-extensions",
  "#nexus/reports",
  "#tools/nexus",
];

const runtimeImport = /^(?:import|export)\s+(?!type\b)[^;]*?\bfrom\s+"(?<specifier>[^"]+)"|\bimport\("(?<loaded>[^"]+)"\)/gmv;

const outputSchema = object({
  systemMessage: string(),
});

function resolveSource(specifier: string): string {
  return fileURLToPath(import.meta.resolve(specifier));
}

function isWithin(specifier: string, alias: string): boolean {
  return (
    specifier === alias ||
    specifier.startsWith(alias.endsWith(":") ? alias : `${alias}/`)
  );
}

function isFollowed({ specifier, loaded }: Record<string, string | undefined>) {
  return (
    specifier !== undefined ||
    loaded === "#bin/metalbrain" ||
    followedLoads.some((alias) => {
      return loaded !== undefined && isWithin(loaded, alias);
    })
  );
}

function listRuntimeImports(file: string): string[] {
  return [...readFileSync(file, "utf-8").matchAll(runtimeImport)]
    .map(({ groups = {} }) => groups)
    .filter(isFollowed)
    .map(({ specifier, loaded }) => {
      return specifier ?? loaded ?? "";
    });
}

function runHook(
  cwd: string,
  event: string,
  input: string,
  options: readonly string[] = [],
) {
  return spawnSync(
    process.execPath,
    [...options, getExecutable("metalbrain"), "hook", "claude", event],
    {
      cwd,
      input,
      encoding: "utf-8",
    },
  );
}

function listOutsideImports(
  entries: readonly string[],
  followed: readonly string[],
  allowed: readonly string[],
) {
  const visited = new Set<string>();

  const outside = new Set<string>();

  const pending = [...entries];

  for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
    if (visited.has(file)) {
      continue;
    }

    visited.add(file);

    for (const specifier of listRuntimeImports(file)) {
      if (followed.some((alias) => isWithin(specifier, alias))) {
        pending.push(resolveSource(specifier));
      } else if (
        !allowed.some((alias) => {
          return isWithin(specifier, alias);
        })
      ) {
        outside.add(specifier);
      }
    }
  }

  return { visited, outside: [...outside] };
}

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test("the hook's module graph loads only its domain, the cli domains and Node builtins", () => {
  const { visited, outside } = listOutsideImports(
    [
      fileURLToPath(
        new URL("../../../bin/metalbrain/executable.ts", import.meta.url),
      ),
    ],
    followedAliases,
    allowedPrefixes,
  );

  expect(outside).toEqual([]);
  expect(visited.size).toBeGreaterThan(5);
});

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test("the call-log and budget actions load only the hook core, the run's reporting and Node builtins", () => {
  const { outside } = listOutsideImports(
    ["postToolUse", "preToolUse", "thoroughness"].map((action) => {
      return resolveSource(`#bin/metalbrain/hook/claude/actions/${action}.ts`);
    }),
    ["#bin/metalbrain/hook", hookCore],
    ["node:", "#nexus/cli", "#nexus/reports"],
  );

  expect(outside).toEqual([]);
});

test(
  "PostToolUse appends the call to its agent's log",
  () => {
    const project = createTemporaryProject();

    const result = runHook(
      project.root,
      "PostToolUse",
      JSON.stringify({
        session_id: "session-1",
        transcript_path: project.resolve("transcript.jsonl"),
        tool_name: "Bash",
        tool_use_id: "toolu_1",
        tool_input: { command: "ls" },
        tool_response: { stdout: "a\n", stderr: "" },
      }),
    );

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toBe("");

    expect(
      JSON.parse(project.read(".ai/stats/session-1/main.calls.jsonl")),
    ).toMatchObject({
      session: "session-1",
      tool: "Bash",
      command: "ls",
    });
  },
  binaryTimeout,
);

test(
  "a malformed payload writes no line, reports it and exits 0",
  () => {
    const project = createTemporaryProject();

    const result = runHook(project.root, "PostToolUse", "{not json");

    expect(result.status, result.stderr).toBe(0);

    expect(
      parse(outputSchema, JSON.parse(result.stdout)).systemMessage,
    ).toMatch(/^metalbrain hook claude PostToolUse did not run/v);

    expect(existsSync(project.resolve(".ai/stats"))).toBe(false);
  },
  binaryTimeout,
);

test(
  "an unknown event prints one message naming metalbrain and exits 0",
  () => {
    const project = createTemporaryProject();

    const result = runHook(project.root, "Nope", "{}");

    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split("\n")).toHaveLength(1);

    expect(parse(outputSchema, JSON.parse(result.stdout)).systemMessage).toBe(
      "metalbrain hook claude Nope did not run, so its checks are off: unknown command 'Nope'",
    );
  },
  binaryTimeout,
);

// @debt asserts which modules load, an implementation detail, instead of behaviour (BL-9f2b2c)
test(
  "a hook run loads no registration module but the hooks'",
  () => {
    const project = createTemporaryProject({
      "trace.mjs": 'import { registerHooks } from "node:module";\nregisterHooks({ load(url, context, next) { process.stderr.write(`loaded ${url}\\n`); return next(url, context); } });\n',
    });

    const result = runHook(project.root, "Stop", "{}", [
      "--import",
      project.resolve("trace.mjs"),
    ]);

    const loaded = result.stderr
      .split("\n")
      .filter((line) => {
        return line.startsWith("loaded ") && line.includes("/bin/");
      })
      .map((line) => line.slice(line.indexOf("/bin/")));

    expect(loaded).toContain("/bin/metalbrain/hook/claude/index.ts");

    expect(
      loaded.filter((file) => {
        return !file.startsWith("/bin/metalbrain/hook/");
      }),
    ).toEqual(["/bin/metalbrain/executable.ts", "/bin/metalbrain/index.ts"]);
  },
  binaryTimeout,
);
