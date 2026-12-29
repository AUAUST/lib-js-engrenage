import { freeze } from "@auaust/toolkit/object";

import { resolveTraits, type ResolvedTraits } from "#project/presets";
import { loadAgentNames, selectPreferredAgents } from "#tools/metalbrain";
import { createManifestEditor } from "#workflows/init/adapters/createManifestEditor.ts";
import type { ConfigKey, ConfigSections, LoadedConfig } from "#project/config";
import type { Prompter, StepContext } from "#project/steps";

export async function createStepContext({
  config,
  prompter,
}: {
  config: LoadedConfig;
  prompter: Prompter;
}): Promise<StepContext> {
  const { registry } = config.context;

  const configured = await config.resolve("preset");

  let preset = configured === false ? undefined : configured.name;

  const resolvedAgents = await config.resolve("agents");

  const agentNames = await loadAgentNames(config);

  let agents: readonly string[] | undefined = resolvedAgents.preferred;

  const overrides = new Map<ConfigKey, () => unknown>();

  function override<Key extends ConfigKey>(
    key: Key,
    resolve: () => ConfigSections[Key] | Promise<ConfigSections[Key]>,
  ) {
    overrides.set(key, resolve);
  }

  override("preset", selectPreset);

  override("traits", getTraits);

  override("agents", async () => {
    return { ...(await config.resolve("agents")), preferred: agents };
  });

  // @debt an override resolving to undefined falls back to the config value, so an override cannot clear a configured key
  function resolve<Key extends ConfigKey>(
    key: Key,
  ): Promise<ConfigSections[Key]>;
  async function resolve(key: ConfigKey): Promise<unknown> {
    const overridden: unknown = await overrides.get(key)?.();

    return overridden ?? config.resolve(key);
  }

  async function selectPreset(): Promise<ConfigSections["preset"]> {
    if (preset === undefined) {
      return false;
    }

    const { entry } = await registry.select("presets", preset, config);

    return entry;
  }

  function getPreset(): string | undefined {
    return preset;
  }

  async function getTraits(): Promise<ResolvedTraits> {
    const selected = await selectPreset();

    return resolveTraits(
      selected === false ? [] : selected.traits,
      await config.resolve("traits.adjustments"),
    );
  }

  function setPreset(chosen: string | undefined) {
    preset = chosen;
  }

  function setKey<Key extends ConfigKey>(key: Key, value: ConfigSections[Key]) {
    override(key, () => {
      return value;
    });
  }

  function getAgents(): readonly string[] | undefined {
    return agents;
  }

  function setAgents(chosen: readonly string[]) {
    agents = selectPreferredAgents(chosen, agentNames);
  }

  return freeze<StepContext>({
    resolve,
    input: config.input,
    origin: config.origin,
    context: config.context,
    validate: config.validate,
    forget: config.forget,
    getAgents,
    setAgents,
    filesystem: config.context.filesystem,
    reporter: config.context.reporter,
    getPreset,
    getTraits,
    setPreset,
    setKey,
    confirm: prompter.confirm,
    select: prompter.select,
    multiselect: prompter.multiselect,
    text: prompter.text,
    ...createManifestEditor(config),
  });
}
