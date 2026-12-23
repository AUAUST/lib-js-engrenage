import type { InferOutput } from "valibot";

import type { githubSnapshotSchema } from "#metalbrain/planning/issues/api/config/schemas/githubSnapshotSchema.ts";

export type GithubSnapshot = InferOutput<typeof githubSnapshotSchema>;
