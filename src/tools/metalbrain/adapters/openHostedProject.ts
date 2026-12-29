import { some } from "@auaust/toolkit/array";
import type {
  HostedProject,
  HostReporter,
} from "@auaust/metalbrain/hosting/v1";

import { metalbrain } from "#constants";
import type { ConfigContext } from "#project/config";
import type { MetalbrainHosting } from "#tools/metalbrain/package";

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
 * The project of `context`, over the files it staged, as `openProject` reads it
 * for the agents `preferred`; only functions of the same metalbrain copy take it.
 *
 * @throws {Error} Metalbrain's config is missing.
 */
export async function openHostedProject(
  context: ConfigContext,
  {
    openProject,
    preferred,
  }: {
    readonly openProject: MetalbrainHosting["openProject"];
    readonly preferred?: readonly string[] | undefined;
  },
): Promise<HostedProject> {
  const { root, filesystem } = context;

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
