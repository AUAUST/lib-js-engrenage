/**
 * The boolean options given to a sync target, by flag name; a flag not
 * given is absent.
 *
 * @experimental
 */
export type SyncFlags = Readonly<Partial<Record<string, boolean>>>;
