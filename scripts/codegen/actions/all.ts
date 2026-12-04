import apis from "#scripts/codegen/actions/apis.ts";
import config from "#scripts/codegen/actions/config.ts";
import editions from "#scripts/codegen/actions/editions.ts";
import rules from "#scripts/codegen/actions/rules.ts";
import schemas from "#scripts/codegen/actions/schemas.ts";

// @debt restates the generators the codegen group lists as subcommands, so a new generator joins both lists
export default async function (options: { check: boolean }): Promise<void> {
  await editions(options);

  await apis([], options);

  await config(options);

  await rules(options);

  await schemas(options);
}
