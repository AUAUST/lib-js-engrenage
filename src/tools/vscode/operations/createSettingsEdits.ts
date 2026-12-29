import { isString } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { flattenJsonObject } from "#foundation/json";
import { loadLazy } from "#foundation/modules";
import type { LoadedConfig } from "#project/config";
import type { IntegrationEntry } from "#tools/vscode/ports";
import type { SettingEdit, Settings } from "#tools/vscode/types";

function identifySettings(
  settings: Settings,
  identifiers: IntegrationEntry["identifiers"],
): SettingEdit[] {
  return map(flattenJsonObject(settings), (edit): SettingEdit => {
    const [key, ...rest] = edit.path;

    const identifier = rest.length === 0 && isString(key)
      ? identifiers?.[key]
      : undefined;

    return identifier === undefined ? edit : { ...edit, identifier };
  });
}

/**
 * The settings each of the `applicable` integrations contributes, those derived
 * from the config included.
 */
export async function createSettingsEdits(
  config: LoadedConfig,
  applicable: readonly IntegrationEntry[],
): Promise<SettingEdit[]> {
  const edits = await awaitAll(
    map(applicable, async ({ settings = {}, derived, identifiers }) => {
      const derivedSettings = derived === undefined
        ? {}
        : await (
            await loadLazy(derived)
          )(config);

      return [
        ...identifySettings(settings, identifiers),
        ...identifySettings(derivedSettings, identifiers),
      ];
    }),
  );

  return flatMap(edits, (integrationEdits) => integrationEdits);
}
