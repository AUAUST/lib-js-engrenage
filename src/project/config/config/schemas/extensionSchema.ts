import {
  array,
  check,
  custom,
  exactOptional,
  instance,
  literal,
  looseObject,
  objectWithRest,
  picklist,
  pipe,
  record,
  string,
  union,
  type GenericSchema,
} from "valibot";

import { isFunction, isPlainObject, isString } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/string";
import type { SlotDeclaration } from "@auaust/nexus/extensions";

import { keyScopes } from "#project/config/constants";
import type { LanguageExtension } from "#batiment/languages";
import type {
  DirectiveDeclaration,
  Extension,
  FileResource,
  KeyDeclaration,
} from "#project/config/types";

type Owned = NonNullable<Extension["owns"]>;

type Contributed = NonNullable<Extension["contributes"]>;

function isPartKey(input: string): boolean {
  return includes(input, "#");
}

const objectSchema = looseObject({});

const ownsSchema: GenericSchema<unknown, Owned> = objectWithRest(
  {
    keys: exactOptional(
      record(
        string(),
        looseObject({
          input: exactOptional(string()),
          scope: exactOptional(picklist(keyScopes)),
          load: custom<KeyDeclaration["load"]>(
            isFunction,
            "Expected a load function",
          ),
        }),
      ),
    ),
    slots: exactOptional(
      record(
        string(),
        custom<SlotDeclaration>(isPlainObject, "Expected a slot declaration"),
      ),
    ),
    files: exactOptional(
      record(
        string(),
        looseObject({
          locate: custom<FileResource["locate"]>(
            isFunction,
            "Expected a locate function",
          ),
          scope: exactOptional(picklist(["project", "scoped"])),
        }),
      ),
    ),
    parts: exactOptional(
      record(
        pipe(string(), check(isPartKey, "Expected a key holding #")),
        literal(true),
      ),
    ),
    directives: exactOptional(
      record(
        string(),
        looseObject({
          files: custom<DirectiveDeclaration["files"]>(
            isFunction,
            "Expected a files function",
          ),
          load: custom<DirectiveDeclaration["load"]>(
            isFunction,
            "Expected a load function",
          ),
        }),
      ),
    ),
    markers: exactOptional(record(string(), literal(true))),
  },
  record(string(), objectSchema),
);

const contributesSchema = custom<Contributed>(
  isPlainObject,
  "Expected contributions by slot",
);

const whenSchema = union([
  looseObject({ config: string() }),
  looseObject({ installed: string(), preset: exactOptional(string()) }),
  looseObject({ preset: string() }),
]);

export const extensionSchema: GenericSchema<unknown, Extension> = looseObject({
  name: string(),
  title: exactOptional(string()),
  requires: exactOptional(array(string())),
  package: exactOptional(looseObject({ name: string(), version: string() })),
  when: exactOptional(whenSchema),
  root: exactOptional(instance(URL)),
  compatibility: exactOptional(looseObject({ engrenage: string() })),
  batiment: exactOptional(
    custom<LanguageExtension>((input) => {
      return isPlainObject(input) && isString(input.name);
    }, "Expected a batiment language extension"),
  ),
  owns: exactOptional(ownsSchema),
  contributes: exactOptional(contributesSchema),
});
