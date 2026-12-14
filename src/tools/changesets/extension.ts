import {
  changelogGlob,
  changesetDirectory,
  changesetsCli,
  changesetsFiller,
} from "#tools/changesets/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Active when `@changesets/cli` is installed; owns the changelogs and the
 * `.changeset` directory, syncs `.changeset/config.json`, fills the `@changesets`
 * block with the changelog verbs and bump levels, and checks changesets against
 * the changeset format in the gate.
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
    "agents.fillers": [
      {
        name: changesetsFiller,
        async load() {
          const {
            renderChangesetConventions,
          } = await import("#tools/changesets/utils/renderChangesetConventions.ts");

          return renderChangesetConventions;
        },
      },
    ],
    "gate.steps": [
      {
        name: "changesets",
        stage: "checks",
        audience: "everyone",
        async load() {
          const {
            checkChangesets,
          } = await import("#tools/changesets/operations/checkChangesets.ts");

          return checkChangesets;
        },
        check: {
          async load() {
            const {
              checkChangesets,
            } = await import("#tools/changesets/operations/checkChangesets.ts");

            return checkChangesets;
          },
        },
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
