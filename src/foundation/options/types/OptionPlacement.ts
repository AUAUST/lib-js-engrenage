import type { Resolution } from "@auaust/nexus/options";

/**
 * Where an option stands, with what names its sources and receives its findings.
 */
export type OptionPlacement = Omit<Resolution<unknown>, "context">;
