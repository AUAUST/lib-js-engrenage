import {
  linksFile,
  lockfile,
  lockfileResource,
  pnpmWorkspaceFile,
} from "#tools/pnpm/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the lockfile, `pnpm-workspace.yaml` and the uncommitted record of linked
 * checkouts, syncs the workspace settings and the `prepare` script restoring the
 * links, and checks the linked symlinks.
 */
export default {
  name: "tools/pnpm",
  owns: {
    files: {
      [lockfileResource]: {
        title: "pnpm",
        generated: true,
        formatted: false,
        diffed: false,
        locate(): FileLocation {
          return { file: lockfile };
        },
      },
      "pnpm-workspace.yaml": {
        title: "pnpm",
        locate(): FileLocation {
          return { file: pnpmWorkspaceFile };
        },
      },
      "state.links": {
        title: "Linked checkouts",
        committed: false,
        locate(): FileLocation {
          return { file: linksFile };
        },
      },
    },
  },
  contributes: {
    "sync.targets": [
      {
        name: "pnpm",
        stage: "write",
        async load() {
          const {
            syncWorkspaceFile,
          } = await import("#tools/pnpm/setup/syncWorkspaceFile.ts");

          return syncWorkspaceFile;
        },
      },
      {
        name: "prepare",
        stage: "write",
        async load() {
          const {
            syncPrepare,
          } = await import("#tools/pnpm/setup/syncPrepare.ts");

          return syncPrepare;
        },
      },
      {
        name: "links",
        stage: "check",
        async load() {
          const {
            checkLinks,
          } = await import("#tools/pnpm/setup/checkLinks.ts");

          return checkLinks;
        },
      },
    ],
  },
} satisfies Extension;
