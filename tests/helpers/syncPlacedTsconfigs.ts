import { join } from "node:path";

import {
  flattenDiagnosticMessageText,
  getParsedCommandLineOfConfigFile,
  sys,
} from "typescript";

import { map, toSorted } from "@auaust/toolkit/array";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { withSourceRuntime } from "#tests/helpers/withSourceRuntime.ts";
import { syncTsconfigFiles } from "#tools/typescript/setup/syncTsconfigFiles.ts";

export async function syncPlacedTsconfigs(
  environments: Record<string, unknown>,
  files: Record<string, string>,
) {
  const project = createTemporaryProject({
    "package.json": "{}",
    "tsconfig.json": "{}",
    "src/index.ts": "",
    "src/web/app.ts": "",
    "src/web/pages/home.ts": "",
    ...files,
  });

  const config = createProjectConfig({
    root: project.root,
    raw: withSourceRuntime({
      environments: {
        web: {
          preset: "src",
          dirs: ["src/web"],
          execution: { syntax: "2026-10" },
        },
        ...environments,
      },
    }),
    configFile: undefined,
  });

  await syncTsconfigFiles(config);

  await config.context.filesystem.flush();

  return (tsconfig: string) => {
    const parsed = getParsedCommandLineOfConfigFile(
      join(project.root, tsconfig),
      undefined,
      {
        ...sys,
        onUnRecoverableConfigFileDiagnostic({ messageText }) {
          throw new Error(flattenDiagnosticMessageText(messageText, "\n"));
        },
      },
    );

    return toSorted(
      map(parsed?.fileNames, (file) => {
        return file.slice(project.root.length + 1);
      }),
    );
  };
}
