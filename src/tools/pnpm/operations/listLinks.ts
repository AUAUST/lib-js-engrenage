import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { looseObject, string } from "valibot";

import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, keys } from "@auaust/toolkit/object";

import { packageJsonFile } from "#constants";
import { isMissingError } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { checkBuildSources } from "#project/build";
import { gitSourceHistory } from "#tools/git/adapters/gitSourceHistory.ts";
import { modulesDirectory } from "#tools/pnpm/constants";
import { inspectLink } from "#tools/pnpm/operations/inspectLink.ts";
import { readLinks } from "#tools/pnpm/operations/readLinks.ts";
import { readPackageManifest } from "#tools/pnpm/operations/readPackageManifest.ts";
import type { LinkState } from "#tools/pnpm/types";
import type { Directory } from "#types";

const versionSchema = looseObject({ version: string() });

async function readInstalledVersion(root: Directory, name: string) {
  const path = join(root, modulesDirectory, name, packageJsonFile);

  try {
    const content = await readFile(path, "utf-8");

    return validate(versionSchema, parseJson(content, path), path).version;
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }
}

async function listPeerMismatches(
  root: Directory,
  directory: Directory,
  peers: Readonly<Record<string, string>>,
) {
  const versions = await awaitAll(
    map(keys(peers), async (name) => {
      return {
        name,
        installed: await readInstalledVersion(root, name),
        linked: await readInstalledVersion(directory, name),
      };
    }),
  );

  return flatMap(versions, ({ name, installed, linked }) => {
    return installed === undefined ||
      linked === undefined ||
      installed === linked
      ? []
      : {
          name,
          installed,
          linked,
        };
  });
}

/**
 * The state of every link `root` records: whether its checkout still exists,
 * whether its symlink and executables still point at it, how the checkout's
 * build stands against its committed sources, and the peer dependencies `root`
 * installs at another version than the checkout.
 */
export async function listLinks(root: Directory): Promise<LinkState[]> {
  return awaitAll(
    map(entries(await readLinks(root)), async ([short, link]) => {
      const { directory } = link;

      const { present, holds } = await inspectLink(root, link);

      if (!present) {
        return {
          short,
          directory,
          present,
          holds,
          build: undefined,
          peers: [],
        };
      }

      const manifest = await readPackageManifest(directory);

      const [build, peers] = await awaitAll([
        checkBuildSources(directory, gitSourceHistory),
        listPeerMismatches(root, directory, manifest.peerDependencies ?? {}),
      ]);

      return {
        short,
        directory,
        present,
        holds,
        build,
        peers,
      };
    }),
  );
}
