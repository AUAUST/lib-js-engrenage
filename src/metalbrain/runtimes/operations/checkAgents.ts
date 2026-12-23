import { posix } from "node:path";

import { createExecutable, ExecutableError } from "@auaust/extendo/executables";

import {
  formatReferenceMarker,
  listStaleSkillFiles,
  syncFrontmatter,
  type FragmentRenderer,
  type InstructionFormatter,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import { agentsFile } from "#metalbrain/instructions/constants";
import { claudeFile, skillFileName } from "#metalbrain/runtimes/constants";
import { checkAgentHooks } from "#metalbrain/runtimes/operations/checkAgentHooks.ts";
import { getInstructionTemplates } from "#metalbrain/runtimes/operations/getInstructionTemplates.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type {
  Agent,
  AgentCheckFinding,
  HookRoots,
  ResolvedAgents,
} from "#metalbrain/runtimes/types";
import type { Directory } from "#types";

export async function checkAgents({
  filesystem,
  root,
  agents,
  fragments,
  instructions,
  renderer,
  runtimes,
  roots,
  format,
}: {
  filesystem: Filesystem;
  root: Directory;
  agents: ResolvedAgents;
  fragments: FragmentSources;
  instructions: InstructionRegistry;
  renderer: FragmentRenderer;
  runtimes: readonly AgentRuntime[];
  roots: HookRoots;
  format: InstructionFormatter;
}): Promise<AgentCheckFinding[]> {
  const preferred = agents.preferred ?? [];

  const findings: AgentCheckFinding[] = [];

  if (preferred.length === 0) {
    return findings;
  }

  function add(
    agent: Agent,
    status: AgentCheckFinding["status"],
    message: string,
  ) {
    findings.push({
      agent,
      status,
      message,
    });
  }

  const { skills, agents: ownBodied } = await getInstructionTemplates({
    agents,
    fragments,
    instructions,
    renderer,
    runtimes,
    roots,
  });

  for (const agent of preferred) {
    // @debt requires Claude's CLAUDE.md of every runtime; the `agents.runtimes` contribution could name the file each reads
    for (const required of [agentsFile, claudeFile]) {
      const present = await filesystem.exists(required);

      add(
        agent,
        present ? "configured" : "conflicting",
        `${required}: ${present ? "present" : "missing required instructions"}`,
      );
    }

    if (agents.claudeSettings === false) {
      add(
        agent,
        "disabled",
        `${agent} hook synchronization is disabled in engrenage config`,
      );
    }

    const directories = runtimes
      .filter(({ name }) => name === agent)
      .flatMap((runtime) => [runtime.skills, runtime.agents])
      .filter((directory) => directory !== undefined);

    for (const template of [...skills, ...ownBodied]) {
      const files = template.files.filter(({ file }) => {
        return directories.some((directory) => {
          return file.startsWith(`${directory}/`);
        });
      });

      const marker = formatReferenceMarker(template.reference);

      const installed = await Promise.all(
        files.map(({ file }) => filesystem.read(file)),
      );

      if (
        !installed.some((content) => {
          return content?.includes(marker);
        })
      ) {
        continue;
      }

      for (const output of files) {
        const current = await filesystem.read(output.file);

        const body = await format(output.body, output.file);

        const valid = (
          current !== undefined &&
          current.includes(formatReferenceMarker(output.reference)) &&
          (output.frontmatter === undefined ||
            syncFrontmatter(current, output.frontmatter, output.file) ===
              current) &&
          current.includes(body.trim())
        );

        add(
          agent,
          valid ? "configured" : "conflicting",
          `${output.file}: ${valid ? "generated output current" : "missing or conflicting generated output; sync agents"}`,
        );
      }

      const skillFile = files.find(({ file }) => {
        return posix.basename(file) === skillFileName;
      });

      if (skillFile === undefined) {
        continue;
      }

      for (const file of await listStaleSkillFiles(
        filesystem,
        skillFile.file,
        template,
      )) {
        add(
          agent,
          "conflicting",
          `${file}: stale supporting file of a shipped skill; sync agents`,
        );
      }
    }

    findings.push(...(await checkAgentHooks(filesystem, agent, roots)));

    try {
      const {
        stdout,
      } = await createExecutable(agent)(["--version"], { cwd: root });

      // @debt hardcodes the inspected client versions, so every newer client reports runtime-unverified until someone edits them
      const inspected = /\b2\.1\.318\b/.test(stdout);

      add(
        agent,
        inspected ? "configured" : "runtime-unverified",
        `${stdout.trim()}: ${inspected ? "local capability inspection recorded; native hook execution remains unverified" : "no established compatibility evidence; run a disposable native dispatch/stop check"}`,
      );
    } catch (error) {
      if (!(error instanceof ExecutableError)) {
        throw error;
      }

      add(
        agent,
        "unsupported",
        `${agent}: client version unavailable (${error.message}); install a supported local client`,
      );
    }

    add(
      agent,
      "runtime-unverified",
      "Verify project hooks in the native client; file presence cannot establish effective user/system settings or execution.",
    );
  }

  return findings;
}
