import { dirname } from "node:path";

import { minimatch } from "minimatch";
import { parse } from "yaml";

import { createConfigLoader, type ConfigLoader } from "@auaust/nexus/config";
import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { every, some } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { files, project } from "#constants";
import {
  isWithin,
  pathExists,
  readTextFile,
  relativeWithin,
  resolve,
} from "#foundation/filesystem";
import type { RawConfig } from "#project/config/types";
import type { Directory, File, Glob } from "#types";

interface Workspace {
  root: Directory;
  packages: readonly Glob[];
}

function readWorkspacePackages(content: string, file: File): readonly Glob[] {
  const settings: unknown = parse(content);

  if (settings == null) {
    return [];
  }

  if (!isPlainObject(settings)) {
    throw new TypeError(`${file} must contain a YAML mapping`);
  }

  const { packages } = settings;

  if (packages == null) {
    return [];
  }

  if (!isArray(packages) || !every(packages, (glob) => isString(glob))) {
    throw new TypeError(`packages in ${file} must be a list of globs`);
  }

  return packages;
}

// @debt duplicates the pnpm-workspace.yaml reading of `tools/pnpm`, which sits above `project/config` and cannot be imported here
async function findWorkspace(
  directory: Directory,
): Promise<Workspace | undefined> {
  const file = resolve(directory, files.pnpmWorkspace);

  const content = await readTextFile(file);

  if (content !== undefined) {
    return {
      root: directory,
      packages: readWorkspacePackages(content, file),
    };
  }

  const parent = dirname(directory);

  return parent === directory ? undefined : findWorkspace(parent);
}

function isWorkspacePackage(
  directory: Directory,
  { root, packages }: Workspace,
): boolean {
  if (!isWithin(root, directory)) {
    return false;
  }

  const path = relativeWithin(root, directory);

  const included = some(packages, (glob) => {
    return !startsWith(glob, "!") && minimatch(path, glob);
  });

  return (
    included &&
    !some(packages, (glob) => {
      return startsWith(glob, "!") && minimatch(path, glob.slice(1));
    })
  );
}

async function isProjectRoot(
  directory: Directory,
  workspace: Workspace | undefined,
): Promise<boolean> {
  if (directory === workspace?.root) {
    return true;
  }

  if (!(await pathExists(resolve(directory, files.packageJson)))) {
    return false;
  }

  return workspace === undefined || !isWorkspacePackage(directory, workspace);
}

function createRootCheck(
  start: Directory,
): (directory: Directory) => Promise<boolean> {
  let workspace: Promise<Workspace | undefined> | undefined;

  return async function endsClimb(directory) {
    workspace ??= findWorkspace(start);

    return isProjectRoot(directory, await workspace);
  };
}

/**
 * Creates the loader of engrenage's config as the project states it, an empty
 * one standing for a missing file. Its climb ends at the pnpm workspace's root,
 * or at a package the workspace does not list.
 *
 * @confined
 */
export function createRawConfigLoader(): ConfigLoader<RawConfig> {
  return createConfigLoader({
    name: project,
    createRootCheck,
    missing: () => {
      return {};
    },
  });
}
