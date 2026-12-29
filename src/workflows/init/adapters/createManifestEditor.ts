import type { JSONPath } from "jsonc-parser";

import { getOwn } from "@auaust/toolkit/object";

import { engrenage, packageJsonFile } from "#constants";
import { readJsonValue, type JsonValue } from "#foundation/json";
import { jsonIndentation } from "#project/format/constants";
import { writePackageJsonValue } from "#project/package";
import { createPnpmInvocation } from "#tools/pnpm";
import type { LoadedConfig } from "#project/config";
import type { Invocation, StepContext } from "#project/steps";
import type { File, PackageName } from "#types";

import manifest from "#package.json" with { type: "json" };

type ManifestEditor = Pick<
  StepContext,
  | "readPackageJson"
  | "writePackageJson"
  | "hasDependency"
  | "addDevDependency"
  | "invoke"
  | "getInvocations"
>;

const exactVersion = /^\d+\.\d+\.\d+(?:-[\w.]+)?$/;

function resolveExactVersion(name: PackageName): string {
  const version = getOwn(manifest.devDependencies, name);

  if (version === undefined || !exactVersion.test(version)) {
    throw new Error(`${engrenage} pins no exact version of ${name}`);
  }

  return version;
}

function resolveDependencyRange(name: PackageName): string {
  if (name === engrenage) {
    return `^${manifest.version}`;
  }

  const range = getOwn(manifest.peerDependencies, name);

  if (range === undefined) {
    throw new Error(`${engrenage} declares no supported range for ${name}`);
  }

  return range;
}

/**
 * The part of a step's context editing the project's `package.json` and
 * gathering the commands to run after the steps, an install first once a
 * dependency is added.
 */
export function createManifestEditor(config: LoadedConfig): ManifestEditor {
  const filesystem = config.context.filesystem;

  const invocations: Invocation[] = [];

  let installs = false;

  async function requirePackageJson(): Promise<File> {
    const path = await config.resolve("packageJsonPath");

    // @debt the "No package.json found" guard is repeated in createTsdownConfig, syncChangesetConfig and createPackageJson's describeMissing; the resolved config could expose a required package.json path
    if (path === undefined) {
      throw new Error(`No ${packageJsonFile} found in ${config.context.root}`);
    }

    return path;
  }

  async function readManifest(path: File): Promise<string> {
    const content = await filesystem.read(path);

    if (content === undefined) {
      throw new Error(`${path} was removed during engrenage init`);
    }

    return content;
  }

  async function readPackageJson(location: JSONPath): Promise<unknown> {
    const path = await requirePackageJson();

    return readJsonValue(await readManifest(path), path, location);
  }

  async function writePackageJson(
    location: readonly [string] | readonly [string, string],
    value: JsonValue,
  ) {
    const path = await requirePackageJson();

    await filesystem.write(
      path,
      writePackageJsonValue(
        await readManifest(path),
        path,
        location,
        value,
        jsonIndentation,
      ),
    );
  }

  async function hasDependency(name: PackageName): Promise<boolean> {
    const dependencies = await config.resolve("dependencies");

    return dependencies.hasDependency(name);
  }

  async function addDevDependency(
    name: PackageName,
    { exact = false, range }: { exact?: boolean; range?: string } = {},
  ) {
    if (await hasDependency(name)) {
      return;
    }

    await writePackageJson(
      ["devDependencies", name],
      exact
        ? resolveExactVersion(name)
        : (range ?? resolveDependencyRange(name)),
    );

    installs = true;
  }

  function invoke(invocation: Invocation) {
    invocations.push(invocation);
  }

  function getInvocations(): readonly Invocation[] {
    if (!installs) {
      return [...invocations];
    }

    return [createPnpmInvocation(["install"]), ...invocations];
  }

  return {
    readPackageJson,
    writePackageJson,
    hasDependency,
    addDevDependency,
    invoke,
    getInvocations,
  };
}
