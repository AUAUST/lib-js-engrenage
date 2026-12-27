import { relative } from "node:path";

import { isString } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { packageJsonFile } from "#constants";
import { isScopedName } from "#project/package";
import { accessByVisibility } from "#project/package/constants";
import type { StepContext } from "#project/steps";

/**
 * Checks that npm can give the package the visibility the steps planned
 * so far leave it.
 *
 * @throws {Error} The package is published, private and unscoped.
 */
export async function checkVisibility(context: StepContext): Promise<void> {
  const [{ published }, visibility, name] = await awaitAll([
    context.getTraits(),
    context.resolve("visibility"),
    context.readPackageJson(["name"]),
  ]);

  if (!published || visibility === "public" || isScopedName(name)) {
    return;
  }

  const { configFile, root } = context.context;

  const label = isString(name) ? name : "without a name";

  const statement = configFile === undefined
    ? `\`"publishConfig": { "access": "${accessByVisibility.public}" }\` in ${packageJsonFile}`
    : `\`visibility: "public"\` in ${relative(root, configFile)}`;

  throw new Error(
    join(
      [
        `The package ${label} is unscoped, so npm cannot make it private. Nothing was written; before running engrenage init again, either:`,
        `- scope its \`name\` in ${packageJsonFile}, as in @scope/name`,
        `- state ${statement}, for anyone to install it`,
      ],
      "\n",
    ),
  );
}
