import { metalbrainPluginName, pluginName } from "#tools/eslint/constants";

export function resolvePluginName(
  category: string,
  convention: string,
): string {
  return category === "docs" && convention === "debtMarkers"
    ? metalbrainPluginName
    : pluginName;
}
