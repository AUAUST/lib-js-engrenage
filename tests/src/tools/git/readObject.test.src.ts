import { expect, test } from "vitest";

import { fakeExecutables } from "@auaust/extendo/testing";

import { readObject } from "#tools/git";

test("reads no object only from an empty output", async () => {
  await expect(
    fakeExecutables(
      () => {
        return { exitCode: 1 };
      },
      () => readObject("/project", "missing", "tree"),
    ),
  ).resolves.toBeUndefined();

  await expect(
    fakeExecutables(
      () => {
        return { exitCode: 1, stdout: "unexpected\n" };
      },
      () => readObject("/project", "broken", "tree"),
    ),
  ).rejects.toMatchObject({ exitCode: 1, stdout: "unexpected\n" });
});
