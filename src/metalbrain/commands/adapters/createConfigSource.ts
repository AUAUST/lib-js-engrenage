import { relative } from "node:path";
import { fileURLToPath } from "node:url";

import { map } from "@auaust/toolkit/array";
import { once } from "@auaust/toolkit/function";
import type { Reporter } from "@auaust/extendo/reports";

import {
  createFilesystem,
  formatSyncResult,
  type Filesystem,
} from "#foundation/filesystem";
import { claudeAgentRuntime } from "#metalbrain/claude";
import { ownAgents, planningFeature } from "#metalbrain/commands/constants";
import { isProjectFile } from "#metalbrain/commands/operations/isProjectFile.ts";
import { readTextPackage } from "#metalbrain/commands/operations/readTextPackage.ts";
import { registerRepositories } from "#metalbrain/commands/utils/registerRepositories.ts";
import {
  collectContributors,
  listContributedInstructions,
  listContributingPackages,
} from "#metalbrain/instructions";
import { contributionSlots } from "#metalbrain/instructions/constants";
import { generatePlanningSheetRules, gitReader } from "#metalbrain/planning";
import {
  planningInstructions,
  planningSheetRule,
} from "#metalbrain/planning/constants";
import { selectPreferredAgents, type AgentRuntime } from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { SourceAgents, SourceOption } from "#metalbrain/commands/types";
import type {
  HostFunctions,
  HostRuleGenerator,
  MetalbrainConfig,
} from "#metalbrain/config";

const runtimes = {
  claude: claudeAgentRuntime,
} as const satisfies Record<(typeof ownAgents)[number]["name"], AgentRuntime>;

/**
 * The project metalbrain's own `config` states, its writes staged until settled
 * in `filesystem`, `host` holding the answers its file gives.
 */
export async function createConfigSource(
  config: MetalbrainConfig,
  {
    host: given,
    reporter,
    filesystem = createFilesystem(config.root),
  }: {
    readonly host: HostFunctions;
    readonly reporter: Reporter;
    readonly filesystem?: Filesystem;
  },
): Promise<ProjectSource> {
  const {
    findGateBypass: _findGateBypass,
    listBinaryTraps: _listBinaryTraps,
    checkStop: _checkStop,
    ...host
  } = given;

  const { root, file: configFile } = config;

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

  /**
   * Planning and the packages the config lists, with what it takes of each.
   */
  const loadContributors = once(async () => {
    const [
      { planning },
      listed,
    ] = await Promise.all([config.loadGithub(), config.loadExtensions()]);

    return collectContributors<HostRuleGenerator>(
      [
        {
          name: planningFeature,
          root: textPackage.root,
          when: planning,
          owns: {
            slots: contributionSlots,
          },
          contributes: {
            "agents.instructions": planningInstructions,
            "agents.rules": [
              {
                name: planningSheetRule,
                generate: generatePlanningSheetRules,
              },
            ],
          },
        },
      ],
      {
        root,
        source: configFile,
        listed,
        locateExport: host.locateExport,
      },
    );
  });

  async function listPackages() {
    const { extensions } = await loadContributors();

    return extensions.filter(({ name }) => name !== planningFeature);
  }

  async function listOwnGenerators() {
    const registry = await loadContributors();

    const contributions = await registry.contributions(
      "agents.rules",
      undefined,
    );

    const manifest = fileURLToPath(new URL("package.json", textPackage.root));

    const contributor = (await isProjectFile(root, manifest))
      ? undefined
      : textPackage.name;

    return contributions.map(({ entry }) => {
      return { ...entry, package: contributor };
    });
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
          runtimes: map(ownAgents, ({ name }) => name),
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
    async checkWrites() {
      await formatWrites();

      const outdated = filesystem.discard();

      for (const { file } of outdated) {
        reporter.log(formatSyncResult({ file, status: "outdated" }));
      }

      return outdated.length > 0;
    },
    describeOption,
    loadAgents,
    loadGithub,
    async loadCodeFiles() {
      const { codeFiles } = await config.loadAgents();

      return codeFiles;
    },
    async loadContributions() {
      const registry = await loadContributors();

      const packages = await listPackages();

      return {
        packages: listContributingPackages(packages),
        instructions: await listContributedInstructions(registry, {
          scope: undefined,
          ownRoot: textPackage.root,
        }),
      };
    },
    loadRuntimes() {
      return Promise.resolve(map(ownAgents, ({ name }) => runtimes[name]));
    },
    host: {
      ...host,
      async listFeatures() {
        const [
          packages,
          hosted = [],
        ] = await Promise.all([listPackages(), host.listFeatures?.()]);

        return [...packages.map(({ name }) => name), ...hosted];
      },
      async listRuleGenerators() {
        return [
          ...(await listOwnGenerators()),
          ...((await host.listRuleGenerators?.()) ?? []),
        ];
      },
    },
  };
}
