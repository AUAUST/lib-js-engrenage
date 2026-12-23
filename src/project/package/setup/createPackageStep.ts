import { basename } from "node:path";

import { packageJsonFile } from "#constants";
import { initialVersion, privateLicense } from "#project/package/constants";
import type { Step, StepContext } from "#project/steps";

import manifest from "#package.json" with { type: "json" };

async function isUnset(context: StepContext, field: string): Promise<boolean> {
  return (await context.readPackageJson([field])) === undefined;
}

async function lacksPublishedField(context: StepContext): Promise<boolean> {
  const { published } = await context.getTraits();

  return (
    published &&
    ((await isUnset(context, "description")) ||
      (await isUnset(context, "sideEffects")))
  );
}

export function createPackageStep(): Step {
  return {
    name: `${packageJsonFile} fields`,
    message: `Fill in the missing ${packageJsonFile} fields?`,
    async isMissing(context) {
      return (
        (await isUnset(context, "name")) ||
        (await isUnset(context, "version")) ||
        (await isUnset(context, "author")) ||
        (await isUnset(context, "license")) ||
        (await lacksPublishedField(context))
      );
    },
    async plan(context) {
      const { writePackageJson } = context;

      if (await isUnset(context, "name")) {
        await writePackageJson(
          ["name"],
          await context.text("Package name?", basename(context.context.root)),
        );
      }

      if (await isUnset(context, "version")) {
        await writePackageJson(["version"], initialVersion);
      }

      if (await isUnset(context, "license")) {
        await writePackageJson(["license"], privateLicense);
      }

      if (await isUnset(context, "author")) {
        await writePackageJson(["author"], manifest.author);
      }

      const { published } = await context.getTraits();

      if (!published) {
        return;
      }

      if (await isUnset(context, "description")) {
        const name = await context.readPackageJson(["name"]);

        await writePackageJson(
          ["description"],
          await context.text(
            "What does the package do?",
            `The ${String(name)} library.`,
          ),
        );
      }

      if (await isUnset(context, "sideEffects")) {
        await writePackageJson(["sideEffects"], false);
      }
    },
  };
}
