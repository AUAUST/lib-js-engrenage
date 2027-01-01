import { describe, expect, test } from "vitest";

import {
  createResourceIgnores,
  type FileLocation,
  type LocatedResource,
} from "#project/config";

function resource(
  name: string,
  title: string,
  location: FileLocation,
): LocatedResource {
  return {
    name,
    owner: name,
    title,
    location,
    committed: false,
    generated: false,
    formatted: false,
    linted: true,
    appendOnly: false,
    diffed: true,
    readBy: undefined,
    parts: false,
  };
}

describe("createResourceIgnores", () => {
  test("groups the resources of two owners sharing a title at its first appearance", () => {
    expect(
      createResourceIgnores(
        [
          resource("first", "Cache", { directory: ".first" }),
          resource("output", "Output", { directory: "dist" }),
          resource("second", "Cache", { file: ".second.json" }),
          resource("logs", "Logs", {
            globs: ["**/*.log", "!keep.log"],
          }),
        ],
        { covered: [] },
      ),
    ).toEqual([
      { title: "Cache", globs: ["/.first", "/.second.json"] },
      { title: "Output", globs: ["/dist"] },
      { title: "Logs", globs: ["/**/*.log", "!/keep.log"] },
    ]);
  });

  test("skips a directory inside another and a path under a covered directory", () => {
    expect(
      createResourceIgnores(
        [
          resource("cache", "Cache", { directory: ".cache" }),
          resource("tool", "Cache", { directory: ".cache/tool" }),
          resource("modules", "Modules", {
            directory: "node_modules/.cache/tool",
          }),
        ],
        { covered: ["node_modules", "*.log", "/logs"] },
      ),
    ).toEqual([{ title: "Cache", globs: ["/.cache"] }]);
  });

  test("skips the lines of a resource inside another's whole-directory glob, keeping equal globs once", () => {
    expect(
      createResourceIgnores(
        [
          resource("foreign", "Foreign", { globs: ["engineering/**"] }),
          resource("cache", "Cache", {
            globs: ["engineering/**/.ruff_cache/**", "!engineering/keep"],
          }),
          resource("copy", "Copy", { globs: ["engineering/**"] }),
          resource("other", "Other", { globs: ["fonts/**/.ruff_cache/**"] }),
        ],
        { covered: [] },
      ),
    ).toEqual([
      { title: "Foreign", globs: ["/engineering/**"] },
      { title: "Cache", globs: ["!/engineering/keep"] },
      { title: "Other", globs: ["/fonts/**/.ruff_cache/**"] },
    ]);
  });
});
