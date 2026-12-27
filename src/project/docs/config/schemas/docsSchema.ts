import {
  array,
  exactOptional,
  integer,
  minValue,
  number,
  picklist,
  pipe,
  string,
  union,
} from "valibot";

import { closedObjectSchema, unset } from "@auaust/nexus/options";

import { declare, declareObject, declareRecord } from "#foundation/options";
import { tagDeclarationSchema } from "#project/docs/config/schemas/tagDeclarationSchema.ts";
import {
  docBudgets,
  docOverrun,
  docReaches,
  docRequirements,
} from "#project/docs/constants";

const wordCapSchema = pipe(number(), integer(), minValue(0));

const tierDefault = unset("the tier's default, which a tier without one needs");

const budgetSchema = declareObject(
  {
    declaration: declare(wordCapSchema, {
      description: "Words the description of a declaration's doc may run, its tags left out.",
      optional: tierDefault,
    }),
    member: declare(wordCapSchema, {
      description: "Words the description of a member's doc may run, its tags left out.",
      optional: tierDefault,
    }),
    require: declare(picklist(docRequirements), {
      description: "Severity of the report on a user-facing symbol without a doc.",
      optional: tierDefault,
    }),
    reach: declare(picklist(docReaches), {
      description: "What makes a symbol user-facing: a package entry exporting it with `package`, its domain's index with `domain`, its module with `module`; `surface` reads as `package` in a published package and `domain` in a private one.",
      optional: tierDefault,
    }),
  },
  {
    description: "The doc budget of a tier.",
  },
);

export const docsSchema = declareObject(
  {
    tags: declare(
      union([
        array(tagDeclarationSchema),
        closedObjectSchema({
          append: exactOptional(array(tagDeclarationSchema)),
          exclude: exactOptional(array(string())),
        }),
      ]),
      {
        merge: { kind: "tree" },
        description: [
          "Doc tags the project uses, each built by a tag preset of `@auaust/engrenage/docs` or `createTagPreset`, in their canonical order.",
          "A list replaces the declarations active extensions contribute; `append` replaces a contributed declaration of the same name in place or adds it at the end, and `exclude` drops contributed names.",
        ],
        optional: unset("the declarations active extensions contribute"),
      },
    ),
    budgets: declareRecord(string(), budgetSchema, {
      description: [
        "Doc budgets by tier, the tier each role's `docs` names.",
        "Each value given replaces its default tier's, and a tier without a default gives every value.",
      ],
      optional: { value: docBudgets },
    }),
    overrun: declare(pipe(number(), minValue(1)), {
      description: "Factor of its cap past which a doc over its cap reports `warn` instead of `info`.",
      optional: { value: docOverrun },
    }),
  },
  {
    description: "Documentation comments of the project: the doc tags they may carry and the budgets they keep to.",
    optional: true,
  },
);
