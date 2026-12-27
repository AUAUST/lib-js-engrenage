import { expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { createLefthookStep } from "#tools/lefthook/setup/createLefthookStep.ts";
import { createStepContext } from "#workflows/init/adapters/createStepContext.ts";
import { createPrompter } from "#workflows/init/operations/createPrompter.ts";

test.each([
  [[], true],
  [["lefthook.yml"], false],
  [[".config/lefthook.yml"], false],
  [["lefthook.yml", ".config/lefthook.yml"], false],
])(
  "tells whether a project holding %j lacks the step: %s",
  async (files, missing) => {
    const { root } = createTemporaryProject(
      fromEntries(map(files, (file) => [file, "pre-commit: {}\n"])),
    );

    const context = await createStepContext({
      config: createProjectConfig({
        root,
        raw: {},
        configFile: undefined,
      }),
      prompter: createPrompter({ yes: true }),
    });

    expect(await createLefthookStep().isMissing(context)).toBe(missing);
  },
);
