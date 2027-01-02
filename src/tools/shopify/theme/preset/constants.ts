import { freeze } from "@auaust/toolkit/object";

import type { NamespaceKind } from "#batiment/scopes";
import type { EnvironmentPresetEntry } from "#project/environments";
import type { Glob } from "#types";

export const themeLayoutGlob = "layout/theme.liquid" satisfies Glob;

export const liquidThemeKind = freeze({
  name: "liquid-theme",
  level: "described",
} as const) satisfies NamespaceKind;

export const liquidEnvironmentPreset = freeze({
  name: "liquid-theme",
  languages: freeze(["liquid", "json"] as const),
  bundled: false,
} as const) satisfies EnvironmentPresetEntry;

export const themeNamespaces = freeze([
  freeze({
    name: "layout",
    title: "the theme's layouts",
    dirs: freeze(["layout"] as const),
    kind: liquidThemeKind.name,
    preset: liquidEnvironmentPreset.name,
  } as const),
  freeze({
    name: "templates",
    title: "the theme's templates",
    dirs: freeze(["templates"] as const),
    kind: liquidThemeKind.name,
    preset: liquidEnvironmentPreset.name,
  } as const),
  freeze({
    name: "sections",
    title: "the theme's sections and section groups",
    dirs: freeze(["sections"] as const),
    kind: liquidThemeKind.name,
    preset: liquidEnvironmentPreset.name,
  } as const),
  freeze({
    name: "snippets",
    title: "the theme's snippets",
    dirs: freeze(["snippets"] as const),
    kind: liquidThemeKind.name,
    preset: liquidEnvironmentPreset.name,
  } as const),
  freeze({
    name: "blocks",
    title: "the theme's blocks",
    dirs: freeze(["blocks"] as const),
    kind: liquidThemeKind.name,
    preset: liquidEnvironmentPreset.name,
  } as const),
  freeze({
    name: "locales",
    title: "the theme's locales",
    dirs: freeze(["locales"] as const),
    kind: "data",
    preset: "data",
  } as const),
  freeze({
    name: "config",
    title: "the theme's settings",
    dirs: freeze(["config"] as const),
    kind: "data",
    preset: "data",
  } as const),
  freeze({
    name: "assets",
    title: "the theme's assets",
    dirs: freeze(["assets"] as const),
    kind: "static",
    preset: "static",
  } as const),
] as const);
