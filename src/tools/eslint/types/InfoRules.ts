type InfoRule<Entry> = Extract<Entry, readonly unknown[]> extends readonly [
  unknown,
  ...infer Options,
]
  ? "info" | ["info", ...Options]
  : "info";

/**
 * The entries of a plugin's rules, which also accept `info`.
 */
export type InfoRules<PluginRules> = {
  [Name in keyof PluginRules]?:
    PluginRules[Name] | InfoRule<NonNullable<PluginRules[Name]>>;
};
