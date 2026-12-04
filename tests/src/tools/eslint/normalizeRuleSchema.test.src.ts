import { describe, expect, test } from "vitest";

import { normalizeRuleSchema } from "#tools/eslint/utils/normalizeRuleSchema.ts";

describe("normalizeRuleSchema", () => {
  test("folds the parent properties into requirement-only branches", () => {
    const schema = {
      type: "array",
      items: {
        type: "object",
        properties: {
          object: {
            type: "string",
          },
          property: {
            type: "string",
          },
        },
        anyOf: [
          {
            required: ["object"],
          },
          {
            required: ["property"],
          },
        ],
        additionalProperties: false,
      },
    };

    const properties = schema.items.properties;

    expect(normalizeRuleSchema(schema)).toEqual({
      type: "array",
      items: {
        anyOf: [
          {
            type: "object",
            properties,
            required: ["object"],
            additionalProperties: false,
          },
          {
            type: "object",
            properties,
            required: ["property"],
            additionalProperties: false,
          },
        ],
      },
    });
  });

  test("drops the keywords that sit next to a reference", () => {
    const schema = {
      type: "object",
      properties: {
        allowList: {
          $ref: "#/definitions/booleanObject",
          description: "Ignored next to a reference.",
        },
      },
    };

    expect(normalizeRuleSchema(schema)).toEqual({
      type: "object",
      properties: {
        allowList: {
          $ref: "#/definitions/booleanObject",
        },
      },
    });
  });

  test("keeps branches that declare their own properties", () => {
    const schema = {
      type: "object",
      properties: {
        name: {
          type: "string",
        },
      },
      oneOf: [
        {
          properties: {
            group: {
              type: "string",
            },
          },
        },
        {
          required: ["name"],
        },
      ],
    };

    expect(normalizeRuleSchema(schema)).toEqual(schema);
  });
});
