import { some } from "@auaust/toolkit/array";
import type {
  HostedProject,
  HostReporter,
} from "@auaust/metalbrain/hosting/v1";

import { metalbrain } from "#constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigContext } from "#project/config";

/**
 * The reporter of `context` without the findings engrenage reports itself.
 */
function createReporter(context: ConfigContext): HostReporter {
  const { reporter } = context;

  function isReported(text: string): boolean {
    // @debt metalbrain hands a finding as its text alone, so only one worded as engrenage's own is told apart
    return some(context.findings(), ({ message }) => message === text);
  }

  return {
    warn(text) {
      if (!isReported(text)) {
        reporter.warn(text);
      }
    },
    info(text) {
      if (!isReported(text)) {
        reporter.info(text);
      }
    },
  };
}

/**
 * What metalbrain's package reads of the project of `context`, over the files
 * it staged, from metalbrain's own config, for the agents `preferred` where
 * that config names none.
 *
 * @throws {Error} That package is not installed, or that config is missing.
 */
export async function openHostedProject(
  context: ConfigContext,
  { preferred }: { readonly preferred?: readonly string[] | undefined } = {},
): Promise<HostedProject> {
  const { root, filesystem } = context;

  const { openProject } = await loadMetalbrain(root, ["openProject"]);

  const project = await openProject(root, {
    reporter: createReporter(context),
    filesystem,
    preferred,
  });

  if (project === undefined) {
    throw new Error(
      `${root} declares ${metalbrain} but holds no .config/metalbrain.ts: create it, default-exporting \`defineMetalbrainConfig.at(import.meta.url)()\` of @auaust/engrenage/metalbrain`,
    );
  }

  return project;
}
