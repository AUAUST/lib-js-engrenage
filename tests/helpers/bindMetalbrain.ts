import { createMetalbrain } from "#bin/metalbrain";
import { createEngrenageHosts } from "#tests/helpers/createEngrenageHosts.ts";

/**
 * The `metalbrain` program over engrenage's projects, as its executable binds it.
 */
export function bindMetalbrain() {
  const { provider } = createEngrenageHosts();

  return createMetalbrain({
    loadProvider: () => Promise.resolve(provider),
  });
}
