type InfoRule<Entry> = Extract<Entry, readonly unknown[]> extends readonly [
  unknown,
  ...infer Options,
]
  ? "info" | ["info", ...Options]
  : "info";

/**
 * Entries of the rules listed packages ship, which also accept `info`.
 */
export type LibraryRules = {
  [Name in keyof Engrenage.PackRules]?:
    | Engrenage.PackRules[Name]
    | InfoRule<NonNullable<Engrenage.PackRules[Name]>>;
};
