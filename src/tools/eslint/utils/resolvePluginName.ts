import {
  batimentPluginName,
  metalbrainPluginName,
  pluginName,
} from "#tools/eslint/constants";

export function resolvePluginName(
  category: string,
  convention: string,
): string {
  if (category !== "structure") {
    return pluginName;
  }

  return convention === "debtMarkers"
    ? metalbrainPluginName
    : batimentPluginName;
}
