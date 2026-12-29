import { changesetsCli } from "#constants";
import {
  changelogGlob,
  changesetDirectory,
  changesetInstructions,
} from "#tools/changesets/constants";
import type { Extension, FileLocation } from "#project/config";

async function loadChangesetsCheck() {
  const {
    checkChangesets,
  } = await import("#tools/changesets/operations/checkChangesets.ts");

  return checkChangesets;
}

/**
 * Active when `@changesets/cli` is installed; owns the changelogs and the
 * `.changeset` directory, syncs `.changeset/config.json`, contributes the
 * rule on writing changesets, and checks changesets against the changeset
 * format in the gate.
 */
export default {
  name: "tools/changesets",
  when: {
    installed: changesetsCli,
  },
  owns: {
    files: {
      "CHANGELOG.md": {
        title: "Changelog",
        generated: true,
        locate(): FileLocation {
          return { globs: [changelogGlob] };
        },
      },
      "changesets": {
        title: "Changesets",
        locate(): FileLocation {
          return { directory: changesetDirectory };
        },
      },
    },
  },
  contributes: {
    "package.scripts": [
      {
        script: "ci:publish",
        stage: "main",
        async load() {
          const {
            resolvePublishCommand,
          } = await import("#tools/changesets/operations/resolvePublishCommand.ts");

          return resolvePublishCommand;
        },
      },
    ],
    "agents.instructions": changesetInstructions,
    "gate.steps": [
      {
        name: "changesets",
        stage: "checks",
        audience: "everyone",
        load: loadChangesetsCheck,
        check: { load: loadChangesetsCheck },
        stop: { load: loadChangesetsCheck },
      },
    ],
    "sync.targets": [
      {
        name: "changesets",
        stage: "write",
        async load() {
          const {
            syncChangesetConfig,
          } = await import("#tools/changesets/setup/syncChangesetConfig.ts");

          return syncChangesetConfig;
        },
      },
    ],
  },
} satisfies Extension;
