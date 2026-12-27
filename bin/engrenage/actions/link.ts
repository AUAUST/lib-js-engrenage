import { getRunContext } from "@auaust/extendo";
import { join, map } from "@auaust/toolkit/array";

import {
  describeLinkedBuild,
  findLinksRoot,
  linkCheckout,
  listLinks,
  restoreLinks,
  unlinkCheckout,
} from "#tools/pnpm";
import { restoreLinksCommand, unlinkCommand } from "#tools/pnpm/constants";
import { loadValidatedConfig } from "#workflows/config";
import type { LoadedConfig } from "#project/config";

async function link(
  config: LoadedConfig,
  repository: string,
  directory: string,
) {
  const { repositories } = await config.resolve("github");

  await linkCheckout(
    { root: config.context.root, repositories },
    repository,
    directory,
  );

  getRunContext().reporter.log(`Linked ${repository} to ${directory}.`);
}

async function list(root: string) {
  const { reporter } = getRunContext();

  const links = await listLinks(root);

  if (links.length === 0) {
    return void reporter.log("No linked checkout.");
  }

  for (const { short, directory, present, holds, build, peers } of links) {
    reporter.log(`${short}: ${directory}`);

    if (!present) {
      reporter.warn(
        `${short}: the checkout is missing: run \`${unlinkCommand} ${short}\``,
      );
    } else if (!holds) {
      reporter.warn(
        `${short}: the installed package no longer points at the checkout: run \`${restoreLinksCommand}\``,
      );
    }

    const blocked = build === undefined
      ? undefined
      : describeLinkedBuild({ short, directory }, build);

    if (blocked !== undefined) {
      reporter.warn(`${short}: ${blocked}`);
    }

    for (const { name, installed, linked } of peers) {
      reporter.warn(
        `${short}: peer dependency ${name} is ${installed} here and ${linked} in the checkout`,
      );
    }
  }
}

async function restoreAll(root: string) {
  const { reporter } = getRunContext();

  const { restored, missing } = await restoreLinks(root);

  if (restored.length > 0) {
    reporter.log(`Restored ${join(restored, ", ")}.`);
  }

  if (missing.length > 0) {
    throw new Error(
      join(
        map(missing, (short) => {
          return `The checkout linked to ${short} is missing: run \`${unlinkCommand} ${short}\``;
        }),
        "\n",
      ),
    );
  }
}

export default async function (
  repository: string | undefined,
  directory: string | undefined,
  { remove, restore }: { remove?: string | undefined; restore: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const cwd = process.cwd();

  if (repository !== undefined) {
    if (directory === undefined) {
      throw new Error(
        "Expected `engrenage link <repository> <directory>`, `--remove <repository>` or `--restore`",
      );
    }

    const config = await loadValidatedConfig(cwd, { reporter });

    return link(config, repository, directory);
  }

  const root = (await findLinksRoot(cwd)) ?? cwd;

  if (remove !== undefined) {
    await unlinkCheckout(root, remove);

    return void reporter.log(`Restored the installed package of ${remove}.`);
  }

  if (restore) {
    return restoreAll(root);
  }

  return list(root);
}
