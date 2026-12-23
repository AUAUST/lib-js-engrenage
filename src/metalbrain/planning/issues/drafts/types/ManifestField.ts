import type { GithubSnapshot } from "#metalbrain/planning/issues/api";

export type ManifestField = GithubSnapshot["organizations"][string]["fields"][number];
