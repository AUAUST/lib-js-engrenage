import { describe, expectTypeOf, test } from "vitest";

import { declareSection } from "#foundation/options/config/declarers/declareSection.ts";
import type { Resolver } from "#foundation/options/apis";
import type { Section } from "#foundation/options/ports";
import type { ConfigResolver, LoadedConfig } from "#project/config/types";

describe("declareSection", () => {
  test("types the resolver from the section's annotation", () => {
    const probe = declareSection({
      async resolve(_input, config: ConfigResolver): Promise<boolean> {
        return (await config.resolve("traits")).published;
      },
    });

    expectTypeOf(probe).toEqualTypeOf<Section<boolean, ConfigResolver>>();
  });

  test("fits only a host whose resolver gives what it requires", () => {
    interface Sections {
      readonly name: string;
      readonly size: number;
    }

    type Hosted = Section<
      unknown,
      Resolver<{ readonly root: string }, Sections>
    >;

    const plain = declareSection({
      resolve() {
        return 1;
      },
    });

    const fitting = declareSection({
      resolve(
        _input,
        config: Resolver<{ readonly root: string }, { readonly name: string }>,
      ) {
        return config.resolve("name");
      },
    });

    const otherContext = declareSection({
      resolve(_input, config: Resolver<{ readonly root: number }, object>) {
        return config.context.root;
      },
    });

    const otherType = declareSection({
      resolve(_input, config: Resolver<unknown, { readonly name: number }>) {
        return config.resolve("name");
      },
    });

    const otherKey = declareSection({
      resolve(_input, config: Resolver<unknown, { readonly other: unknown }>) {
        return config.resolve("other");
      },
    });

    function resolveOther(
      _input: unknown,
      config: Resolver<{ readonly root: number }, object>,
    ) {
      return config.context.root;
    }

    const handwritten = {
      declaration: undefined,
      live: false,
      resolve: resolveOther,
    };

    expectTypeOf(plain).toExtend<Hosted>();
    expectTypeOf(fitting).toExtend<Hosted>();
    expectTypeOf(otherContext).not.toExtend<Hosted>();
    expectTypeOf(otherType).not.toExtend<Hosted>();
    expectTypeOf(otherKey).not.toExtend<Hosted>();
    expectTypeOf(handwritten).not.toExtend<Hosted>();

    expectTypeOf<
      Section<unknown, Omit<LoadedConfig, "forget" | "validate">>
    >().toExtend<Section<unknown, ConfigResolver>>();

    expectTypeOf<Section<unknown, LoadedConfig>>().not.toExtend<
      Section<unknown, ConfigResolver>
    >();

    expectTypeOf(otherContext).not.toExtend<Section<unknown, ConfigResolver>>();
    expectTypeOf(otherKey).not.toExtend<Section<unknown, ConfigResolver>>();
  });

  test("rejects an annotation that is no resolver", () => {
    declareSection({
      // @ts-expect-error -- a config without `resolve` fails the `Config` constraint
      resolve(_input, config: { readonly context: number }) {
        return config.context;
      },
    });
  });
});
