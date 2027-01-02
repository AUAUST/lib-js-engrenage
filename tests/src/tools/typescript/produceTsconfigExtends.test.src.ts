import { describe, expect, test } from "vitest";

import { syncProjectTsconfigs } from "#tests/helpers/syncProjectTsconfigs.ts";

describe("produceTsconfigExtends", () => {
  test("extends the library tsconfig of the library preset", async () => {
    const read = await syncProjectTsconfigs({ preset: "library" });

    expect(read("tsconfig.json").extends).toBe(
      "@auaust/engrenage/tsconfig/library.json",
    );

    expect(read("src/tsconfig.json").extends).toBe("../tsconfig.json");
  });

  test("extends the base tsconfig without preset", async () => {
    const read = await syncProjectTsconfigs({});

    expect(read("tsconfig.json").extends).toBe(
      "@auaust/engrenage/tsconfig/base.json",
    );
  });

  test("extends the base from an environment tsconfig in a subdirectory", async () => {
    const read = await syncProjectTsconfigs({
      environments: {
        src: {
          tsconfig: { path: "config/tsconfig.src.json" },
        },
      },
    });

    expect(read("config/tsconfig.src.json").extends).toBe("../tsconfig.json");
  });

  test("appends a base as an array", async () => {
    const read = await syncProjectTsconfigs({
      environments: {
        src: {
          tsconfig: {
            extends: { append: ["./custom.json"] },
          },
        },
      },
    });

    expect(read("src/tsconfig.json").extends).toEqual([
      "../tsconfig.json",
      "./custom.json",
    ]);
  });

  test("extends the tests tsconfig from the dist variant", async () => {
    const read = await syncProjectTsconfigs(
      {
        tests: {
          dist: {
            tsconfig: {},
          },
        },
      },
      {
        "tests/index.ts": "",
      },
    );

    expect(read("tests/tsconfig.dist.json").extends).toBe("./tsconfig.json");
  });
});
