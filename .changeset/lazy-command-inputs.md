---
"@auaust/engrenage": minor
---

- Add `Lazy` and `Source` to `future/nexus/cli`: a command's subcommands, options and arguments take values, promises, modules, functions and iterables of them, mixed in one group
- Add lazy descriptions, `consider` and help texts and option choices to `future/nexus/cli`, texts loading for help alone
- Add actions written inline in `command` and `forwardingCommand`, called with the command's parameters
- Add `label` and `find` to `commandSource`, naming a source in errors and answering for one name without listing the others
- Change! the loaders of options, choices and help texts in `command` and `argument` to return the value instead of a function returning it
  Migrate: Return the value from the loader itself, which receives the command path: replace `() => import("./options.ts")`, whose export is a function, with `async (path) => { const { list } = await import("./options.ts"); return list(path); }`.
- Change! the options a command loads to reach its action or `parse` in the options record, beside those declared inline
  Migrate: Where `parse` collects or spreads the options record's remaining keys, name the ones to keep.
- Change! `directorySource` to return a `CommandSource` instead of a function
  Migrate: Pass its result among `subcommands`, or in `commandSource({ commands })`, without calling it.
- Remove! the `CommandLoader` and `LayerLoader` types from `future/nexus/cli`
  Migrate: Type a source of commands `Source<CommandEntry | CommandSource>` and a lazy value `Lazy<T, [path: CommandPath]>`; replace a loader's `label` property with `commandSource({ label, commands })`.
