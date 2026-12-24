import { relative } from "node:path";
import { fileURLToPath } from "node:url";

import { once } from "@auaust/toolkit/function";
import type { Reporter } from "@auaust/extendo/reports";

import { createFilesystem, formatSyncResult } from "#foundation/filesystem";
import { claudeAgentRuntime } from "#metalbrain/claude";
import { isProjectFile } from "#metalbrain/commands/operations/isProjectFile.ts";
import { readTextPackage } from "#metalbrain/commands/operations/readTextPackage.ts";
import { registerRepositories } from "#metalbrain/commands/utils/registerRepositories.ts";
import { generatePlanningSheetRules, gitReader } from "#metalbrain/planning";
import {
  planningInstructions,
  planningSheetRule,
} from "#metalbrain/planning/constants";
import { selectPreferredAgents } from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { SourceAgents, SourceOption } from "#metalbrain/commands/types";
import type { HostFunctions, MetalbrainConfig } from "#metalbrain/config";

/**
 * The project metalbrain's own `config` states, its writes staged until settled
 * and reported through `reporter`, `host` holding the answers its file gives.
 */
export async function createConfigSource(
  config: MetalbrainConfig,
  {
    host: given,
    reporter,
  }: { readonly host: HostFunctions; readonly reporter: Reporter },
): Promise<ProjectSource> {
  const {
    findGateBypass: _findGateBypass,
    listBinaryTraps: _listBinaryTraps,
    checkStop: _checkStop,
    ...host
  } = given;

  const { root, file: configFile } = config;

  const filesystem = createFilesystem(root);

  const textPackage = await readTextPackage();

  async function formatWrites() {
    if (host.format === undefined) {
      return;
    }

    for (const { file } of filesystem.changes()) {
      const content = await filesystem.read(file);

      if (content !== undefined) {
        await filesystem.write(file, await host.format(content, file));
      }
    }
  }

  async function listOwnGenerators() {
    const { planning } = await config.loadGithub();

    if (!planning) {
      return [];
    }

    const manifest = fileURLToPath(new URL("package.json", textPackage.root));

    return [
      {
        name: planningSheetRule,
        package: (await isProjectFile(root, manifest))
          ? undefined
          : textPackage.name,
        generate: generatePlanningSheetRules,
      },
    ];
  }

  function describeOption(name: SourceOption): string {
    return `\`${name}\` in \`${relative(root, configFile)}\``;
  }

  async function loadAgents(): Promise<SourceAgents> {
    const agents = await config.loadAgents();

    return {
      ...agents,
      preferred: (
        agents.preferred &&
        selectPreferredAgents(agents.preferred, {
          runtimes: [claudeAgentRuntime.name],
          option: describeOption("preferred"),
        })
      ),
    };
  }

  async function loadGithub() {
    const { repositories, ...github } = await config.loadGithub();

    return {
      ...github,
      repositories: once(async () => {
        return registerRepositories(
          github.repository ?? (await gitReader.readRepository(root)),
          repositories,
        );
      }),
    };
  }

  return {
    root,
    filesystem,
    reporter,
    syncCommand: "metalbrain sync",
    textPackage,
    formatWrites,
    async flushWrites() {
      await filesystem.flush();
    },
    async settleWrites() {
      await formatWrites();

      for (const result of await filesystem.flush()) {
        reporter.log(formatSyncResult(result));
      }
    },
    describeOption,
    loadAgents,
    loadGithub,
    async loadCodeFiles() {
      const { codeFiles } = await config.loadAgents();

      return codeFiles;
    },
    async loadContributions() {
      const { planning } = await config.loadGithub();

      return {
        packages: [],
        instructions: planningInstructions.map((entry) => {
          return {
            entry,
            origin: textPackage.root,
            active: planning,
          };
        }),
      };
    },
    loadRuntimes() {
      return Promise.resolve([claudeAgentRuntime]);
    },
    host: {
      ...host,
      async listRuleGenerators() {
        return [
          ...(await listOwnGenerators()),
          ...((await host.listRuleGenerators?.()) ?? []),
        ];
      },
    },
  };
}
