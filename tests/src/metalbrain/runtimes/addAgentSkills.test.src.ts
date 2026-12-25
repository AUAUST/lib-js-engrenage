import { describe, expect, test } from "vitest";

import { loadInstructionInputs } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

async function loadConsumer(planning = true) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": `export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: ${planning} } };`,
  });

  return loadOwnSource(project.root);
}

describe("addAgentSkills", () => {
  test("installs an explicit skill and its agent", async () => {
    const source = await loadConsumer();

    await addAgentSkills(await loadInstructionInputs(source), ["debugging"]);

    expect(source.filesystem.changes()).toEqual(
      expect.arrayContaining(
        [".claude/skills/debugging/SKILL.md", ".claude/agents/debugger.md"].map(
          (file) => {
            return { file, status: "created" };
          },
        ),
      ),
    );

    expect(
      await source.filesystem.read(".claude/skills/debugging/SKILL.md"),
    ).toContain("disable-model-invocation: true");

    expect(await source.filesystem.read(".claude/agents/debugger.md")).toMatch(
      /name: debugger[\s\S]*# Debugging/,
    );
  });

  test("writes the agent model and effort to the Claude Code agent", async () => {
    const source = await loadConsumer();

    await addAgentSkills(await loadInstructionInputs(source), ["implement"]);

    expect(await source.filesystem.read(".claude/agents/worker.md")).toMatch(
      /name: worker[\s\S]*model: opus\neffort: medium[\s\S]*# Implementation/,
    );
  });

  test("lets the curation skill be invoked implicitly", async () => {
    const source = await loadConsumer();

    await addAgentSkills(await loadInstructionInputs(source), ["curation"]);

    expect(
      await source.filesystem.read(".claude/skills/curation/SKILL.md"),
    ).not.toContain("disable-model-invocation");

    expect(await source.filesystem.exists(".claude/agents/curator.md")).toBe(
      false,
    );
  });

  test("installs agents selectively, once", async () => {
    const source = await loadConsumer();

    await addAgentSkills(await loadInstructionInputs(source), ["implement"]);

    expect(await source.filesystem.glob(".claude/agents/*.md")).toEqual([
      ".claude/agents/worker.md",
    ]);

    await addAgentSkills(await loadInstructionInputs(source), [
      "debugging",
      "planning",
      "curation",
    ]);

    expect(await source.filesystem.glob(".claude/agents/*.md")).toEqual([
      ".claude/agents/debugger.md",
      ".claude/agents/planner.md",
      ".claude/agents/worker.md",
    ]);

    await source.filesystem.flush();

    await addAgentSkills(await loadInstructionInputs(source), [
      "implement",
      "debugging",
      "planning",
      "curation",
    ]);

    expect(source.filesystem.changes()).toEqual([]);
  });

  test("requires preferred agents", async () => {
    const project = createTemporaryProject({
      ".config/metalbrain.mjs": "export default {};",
    });

    const source = await loadOwnSource(project.root);

    await expect(
      addAgentSkills(await loadInstructionInputs(source), ["planning"]),
    ).rejects.toThrow("`preferred` in `.config/metalbrain.mjs`");
  });

  test.each([false, true])(
    "gates the debugging walk text on planning: %s",
    async (planning) => {
      const source = await loadConsumer(planning);

      await addAgentSkills(await loadInstructionInputs(source), ["debugging"]);

      const skill = await source.filesystem.read(
        ".claude/skills/debugging/SKILL.md",
      );

      expect(skill?.includes("Walk:")).toBe(planning);
      expect(skill?.includes("**The current repository.**")).toBe(planning);
    },
  );
});
