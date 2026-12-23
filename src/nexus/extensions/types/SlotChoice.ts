/**
 * Which of a slot's entries a project takes: all or none, or by entry name,
 * `<scope>/<name>` where the slot scopes names, `*` standing for the others.
 */
export type SlotChoice = boolean | { readonly [entry: string]: boolean };
