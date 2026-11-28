/**
 * Levels of the units nothing ranks, by who declares them: `project` for what the
 * project declares or nothing declares, `packages` for what a package declares;
 * `undefined` leaves them unranked.
 */
export interface EffectFallback {
  readonly project: string | undefined;
  readonly packages: string | undefined;
}
