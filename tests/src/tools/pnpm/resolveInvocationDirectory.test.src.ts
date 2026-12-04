import { describe, expect, test } from "vitest";

import { resolveInvocationDirectory } from "#tools/pnpm/index.ts";

describe("resolveInvocationDirectory", () => {
  test("takes pnpm's invocation directory only while running in the script's package directory", () => {
    const script = {
      INIT_CWD: "/project/sub",
      PNPM_SCRIPT_SRC_DIR: "/project",
    };

    expect([
      resolveInvocationDirectory(script, "/project"),
      resolveInvocationDirectory(script, "/project/other"),
      resolveInvocationDirectory({ INIT_CWD: "/project/sub" }, "/project"),
    ]).toEqual(["/project/sub", "/project/other", "/project"]);
  });
});
