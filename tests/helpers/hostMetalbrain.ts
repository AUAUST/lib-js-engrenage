import { existsSync } from "node:fs";

import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { renderHostedConfig } from "#tests/helpers/renderHostedConfig.ts";
import type { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const name = "@auaust/metalbrain";

/**
 * Has `project` declare metalbrain's installed package and state `options`, as
 * source, in its own metalbrain config, unless it holds one.
 */
export function hostMetalbrain<
  Project extends Pick<
    ReturnType<typeof createTemporaryProject>,
    "read" | "resolve" | "write"
  >,
>(project: Project, options?: string): Project {
  const manifest = existsSync(project.resolve("package.json"))
    ? JSON.parse(project.read("package.json"))
    : {};

  project.write(
    "package.json",
    JSON.stringify({
      ...manifest,
      devDependencies: { ...manifest.devDependencies, [name]: "*" },
    }),
  );

  for (const linked of [name, "@auaust/engrenage"]) {
    const target = project.resolve(`node_modules/${linked}`);

    if (!existsSync(target)) {
      linkPackage(linked, target);
    }
  }

  if (!existsSync(project.resolve(".config/metalbrain.mjs"))) {
    project.write(".config/metalbrain.mjs", renderHostedConfig(options));
  }

  return project;
}
