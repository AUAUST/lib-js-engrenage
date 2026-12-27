import { looseObject, optional, string } from "valibot";

import { flatMap, join, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { split, startsWith, trim } from "@auaust/toolkit/string";

import { packageJsonFile } from "#constants";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import {
  createPackageJson,
  isScopedName,
  type PublishAccess,
  type Visibility,
} from "#project/package";
import { accessByVisibility } from "#project/package/constants";
import { configFile } from "#tools/changesets/constants";
import { npmrcFile } from "#tools/pnpm/constants";
import type { LoadedConfig } from "#project/config";
import type { Directory, File } from "#types";

interface Publishing {
  published: boolean;
  visibility: Visibility;
  access: PublishAccess;
}

const credentialSettings = ["_authToken", "_auth", "_password"] as const;

function listPackageViolations(
  file: File,
  content: string | undefined,
  root: Directory,
  isRoot: boolean,
  { published, visibility, access }: Publishing,
): string[] {
  if (!published || content === undefined) {
    return [];
  }

  const { name, private: unpublished, publishConfig } = createPackageJson({
    root,
    path: file,
    content,
  }).optional;

  if (unpublished === true) {
    return isRoot ? [`${file}: "private": true on a published package`] : [];
  }

  const violations: string[] = [];

  if (publishConfig?.access !== access) {
    violations.push(
      `${file}: publishConfig.access is ${publishConfig?.access ?? "unset"} instead of ${access}`,
    );
  }

  if (visibility === "private" && !isScopedName(name)) {
    violations.push(
      `${file}: the package ${name ?? "without a name"} is unscoped, so npm cannot make it private`,
    );
  }

  if (visibility === "private" && publishConfig?.provenance === true) {
    violations.push(`${file}: publishConfig.provenance is true`);
  }

  return violations;
}

function listNpmrcViolations(
  file: File,
  content: string | undefined,
  { published, visibility }: Publishing,
): string[] {
  return flatMap(split(content ?? "", "\n"), (line): string[] => {
    const setting = trim(line);

    if (
      setting === "" ||
      startsWith(setting, "#") ||
      startsWith(setting, ";")
    ) {
      return [];
    }

    const separator = setting.indexOf("=");

    const key = trim(separator === -1 ? setting : setting.slice(0, separator));

    const settingName = key.slice(key.lastIndexOf(":") + 1);

    if (some(credentialSettings, (credential) => credential === settingName)) {
      return [`${file}: holds the credential ${key}`];
    }

    const value = separator === -1 ? "" : trim(setting.slice(separator + 1));

    if (
      published &&
      visibility === "private" &&
      key === "provenance" &&
      value === "true"
    ) {
      return [`${file}: provenance=true`];
    }

    return [];
  });
}

async function listChangesetViolations(
  config: LoadedConfig,
  { published, access }: Publishing,
): Promise<string[]> {
  const content = await config.context.filesystem.read(configFile);

  if (!published || content === undefined) {
    return [];
  }

  const changesets = validate(
    looseObject({ access: optional(string()) }),
    parseJson(content, configFile),
    configFile,
  );

  return changesets.access === access
    ? []
    : [
        `${configFile}: access is ${changesets.access ?? "unset"} instead of ${access}`,
      ];
}

export async function checkPublishing(config: LoadedConfig) {
  const { filesystem, root } = config.context;

  const [traits, visibility, groups] = await awaitAll([
    config.resolve("traits"),
    config.resolve("visibility"),
    config.resolve("workspaces"),
  ]);

  const publishing: Publishing = {
    published: traits.published,
    visibility,
    access: accessByVisibility[visibility],
  };

  const packages = [
    { dir: undefined, packageJson: packageJsonFile },
    ...flatMap(groups, ({ workspaces }) => workspaces),
  ];

  const violations: string[] = [];

  for (const { dir, packageJson } of packages) {
    const npmrc = dir === undefined ? npmrcFile : `${dir}/${npmrcFile}`;

    violations.push(
      ...listPackageViolations(
        packageJson,
        await filesystem.read(packageJson),
        root,
        dir === undefined,
        publishing,
      ),
      ...listNpmrcViolations(npmrc, await filesystem.read(npmrc), publishing),
    );
  }

  violations.push(...(await listChangesetViolations(config, publishing)));

  if (violations.length > 0) {
    throw new Error(
      join(
        [
          `The publishing configuration could publish the package against its ${publishing.published ? `${visibility} visibility` : "unpublished state"}:`,
          ...map(violations, (violation) => `- ${violation}`),
        ],
        "\n",
      ),
    );
  }
}
