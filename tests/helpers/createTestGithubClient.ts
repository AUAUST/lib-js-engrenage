import { vi } from "vitest";

import {
  createGithubClient,
  type GithubClient,
} from "#metalbrain/planning/issues/api";

export async function createTestGithubClient(): Promise<GithubClient> {
  vi.stubEnv("GH_TOKEN", "t");

  try {
    return await createGithubClient();
  } finally {
    vi.unstubAllEnvs();
  }
}
