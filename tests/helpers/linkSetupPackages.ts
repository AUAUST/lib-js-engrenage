import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { linkSourcePackage } from "#tests/helpers/linkSourcePackage.ts";
import type { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

export function linkSetupPackages({
  resolve,
}: Pick<ReturnType<typeof createTemporaryProject>, "resolve">) {
  linkSourcePackage(resolve("node_modules/@auaust/engrenage"));

  linkPackage("@changesets/cli", resolve("node_modules/@changesets/cli"));
}
