import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { renderHostedConfig } from "#tests/helpers/renderHostedConfig.ts";
import { runGit } from "#tests/helpers/runGit.ts";

/**
 * A Git project of `files` whose `.config/metalbrain.mjs` states `options`, as
 * source, through engrenage's definer, engrenage installed.
 */
export function createHostedProject(
  files: Readonly<Record<string, string>>,
  options?: string,
) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": renderHostedConfig(options),
    ...files,
  });

  runGit(project.root, "init");

  linkPackage(
    "@auaust/engrenage",
    project.resolve("node_modules/@auaust/engrenage"),
  );

  return project;
}
