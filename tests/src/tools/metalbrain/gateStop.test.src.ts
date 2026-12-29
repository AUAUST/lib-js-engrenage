import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

import { literal, object, optional, parse, string } from "valibot";
import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createSyncedRepository } from "#tests/helpers/createSyncedRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { renderHostedConfig } from "#tests/helpers/renderHostedConfig.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";

const outputSchema = object({
  decision: optional(literal("block")),
  reason: optional(string()),
});

async function createRepository() {
  const repository = await createSyncedRepository(
    {
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: { "@auaust/metalbrain": "*", "prettier": "*" },
      }),
      "engrenage.config.ts": 'export default { environments: { src: { execution: { syntax: "2026-10" } } }, extensions: [{ name: "fixture", contributes: { "gate.steps": [{ name: "refusal", stage: "checks", audience: "agents", load: async () => async () => ({ ok: true, output: "" }), stop: { load: async () => async (_, { files }) => ({ ok: !files.includes("fail"), output: "fail is refused" }) } }] } }] };\n',
      ".config/metalbrain.mjs": renderHostedConfig(),
      ".gitignore": "node_modules\n",
    },
    ["@auaust/metalbrain", "prettier"],
  );

  return {
    ...repository,
    payload: {
      session_id: "session",
      agent_id: "agent",
      cwd: repository.project.root,
    },
  };
}

/**
 * The reason a stop is blocked for, whatever notice the hook adds.
 */
function runStop(payload: { cwd: string; agent_type?: string }): {
  block?: string | undefined;
} {
  const { status, stdout, stderr } = runExecutable(
    payload.cwd,
    ["metalbrain", "hook", "claude", "Stop", "gateStop"],
    payload,
  );

  expect(status, stderr).toBe(0);

  const {
    decision,
    reason,
  } = parse(outputSchema, JSON.parse(stdout === "" ? "{}" : stdout));

  return { block: decision === undefined ? undefined : reason };
}

function editFile(
  { project, payload }: Awaited<ReturnType<typeof createRepository>>,
  file: string,
  content: string,
  run: { agent_id?: string } = payload,
) {
  project.write(file, content);

  const { status, output } = runExecutable(
    project.root,
    ["metalbrain", "hook", "claude", "PostToolUse"],
    {
      ...run,
      session_id: payload.session_id,
      cwd: project.root,
      transcript_path: project.resolve("node_modules/transcript.jsonl"),
      tool_name: "Write",
      tool_use_id: "edit",
      tool_input: { file_path: project.resolve(file) },
    },
  );

  expect(status, output).toBe(0);
}

async function hasMarker(root: string): Promise<boolean> {
  const cache = await (await loadConfig(root)).resolve("cache");

  const directory = join(cache.for("gate"), "stops");

  return existsSync(directory) && readdirSync(directory).length > 0;
}

describe(
  "stop gate",
  { timeout: measuredTimeout({ secondsAlone: 13.7 }) },
  () => {
    test("blocks the first stop on a failing tree, lets the second through and blocks again after a change", async () => {
      const repository = await createRepository();

      const { project, payload } = repository;

      editFile(repository, "fail", "first\n");

      const { block } = runStop(payload);

      expect(block).toContain("fail is refused");

      expect(block).toContain(
        "If you must stop now, list these failures in your report and stop again without changing your files:",
      );

      expect(await hasMarker(project.root)).toBe(true);

      expect(runStop(payload).block).toBeUndefined();

      editFile(repository, "fail", "second\n");

      expect(runStop(payload).block).toBeDefined();

      rmSync(project.resolve("fail"));
      editFile(repository, "passing", "content\n");

      expect(runStop(payload).block).toBeUndefined();
      expect(await hasMarker(project.root)).toBe(false);
    });

    test("gates the session's own stop only while it runs a gated agent", async () => {
      const repository = await createRepository();

      const { project } = repository;

      editFile(repository, "fail", "content\n", {});

      const session = { session_id: "session", cwd: project.root };

      expect(runStop(session).block).toBeUndefined();

      expect(
        runStop({ ...session, agent_type: "Explore" }).block,
      ).toBeUndefined();

      expect(
        runStop({ ...session, agent_type: "debugger" }).block,
      ).toBeDefined();
    });

    test("lets a passing tree stop at once", async () => {
      const repository = await createRepository();

      const { project, payload } = repository;

      editFile(repository, "passing", "content\n");

      expect(runStop(payload).block).toBeUndefined();
      expect(await hasMarker(project.root)).toBe(false);
    });
  },
);
