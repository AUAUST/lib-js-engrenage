import { integer, minValue, number, pipe } from "valibot";

import { freeze, keys } from "@auaust/toolkit/object";

/**
 * The TypeScript lib the `apiGroupRoots` groups are generated from: the worker
 * globals, which leave out the browser-only APIs the DOM lib reaches.
 */
export const apiSourceLibrary = "lib.webworker.d.ts";

// @debt Timer handles are typed `number`, the DOM signature, while Node returns an object; `setTimeout` results are not isomorphic.
/**
 * Web API groups an environment's `apis` may select, each by the globals its
 * declarations start from in `apiSourceLibrary`.
 */
export const apiGroupRoots = freeze({
  abort: ["AbortController", "AbortSignal"],
  blob: ["Blob", "File"],
  compression: ["CompressionStream", "DecompressionStream"],
  console: ["console"],
  crypto: ["crypto"],
  encoding: ["TextEncoder", "TextDecoder", "atob", "btoa"],
  events: ["Event", "EventTarget", "CustomEvent"],
  exceptions: ["DOMException"],
  fetch: ["fetch", "Request", "Response", "Headers", "FormData"],
  microtasks: ["queueMicrotask"],
  performance: ["performance"],
  streams: [
    "ReadableStream",
    "WritableStream",
    "TransformStream",
    "ByteLengthQueuingStrategy",
    "CountQueuingStrategy",
    "TextEncoderStream",
    "TextDecoderStream",
  ],
  timers: ["setTimeout", "setInterval", "clearTimeout", "clearInterval"],
  url: ["URL", "URLSearchParams"],
} as const) satisfies Record<string, readonly string[]>;

/**
 * Web API groups an environment's `apis` may select that a whole TypeScript lib
 * declares, each by that lib's file.
 */
export const apiLibraryGroups = freeze({
  disposable: "lib.esnext.disposable.d.ts",
  float16: "lib.es2025.float16.d.ts",
} as const) satisfies Record<string, string>;

/**
 * Every group name an environment's `apis` accepts.
 */
export const apiGroups = freeze([
  ...keys(apiGroupRoots),
  ...keys(apiLibraryGroups),
]);

// @debt valibot's schema types hold mutable arrays in their type-only `~types` and `~standard.types` members, so the read-only check is disabled instead of passing on the schema types
/**
 * A Node major version, as options and environment presets state it.
 */
// eslint-disable-next-line batiment/readonly-constants -- the only mutable members are type-only, absent at runtime
export const nodeMajorSchema = pipe(number(), integer(), minValue(1));

/**
 * Months after a feature becomes newly available before Baseline counts
 * it widely available.
 */
export const baselineWidelyAvailableMonths = 30;

/**
 * Divisor turning a month count into years when shifting dates.
 */
export const monthsPerYear = 12;

/**
 * Build target name of each browser Baseline tracks, keyed by its
 * `baseline-browser-mapping` name.
 */
export const targetBrowsers: Readonly<Record<string, string>> = freeze({
  chrome: "chrome",
  edge: "edge",
  firefox: "firefox",
  safari: "safari",
  safari_ios: "ios",
});
