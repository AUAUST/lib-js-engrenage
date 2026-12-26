import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the GitHub snapshot while `github.planning` is `true`.
 */
export default {
  name: "@auaust/metalbrain/planning",
  // @debt a `planning` stated in `.config/metalbrain.ts` never reaches this activation, which keeps engrenage's default
  when: {
    config: "github.planning",
  },
  owns: {
    files: {
      "state.github": {
        title: "GitHub snapshot",
        generated: true,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            locateSnapshotResource,
          } = await import("#tools/metalbrain/planning/operations/locateSnapshotResource.ts");

          return locateSnapshotResource(config.context.root);
        },
      },
    },
  },
} satisfies Extension;
