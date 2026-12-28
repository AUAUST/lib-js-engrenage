import type { HostFunctions } from "@auaust/metalbrain/config";

type Lister = NonNullable<HostFunctions["listBinaryTraps"]>;

/**
 * A shell trap of one of engrenage's own binaries, as metalbrain's hooks take it.
 */
export type BinaryTrap = Awaited<ReturnType<Lister>>[number];
