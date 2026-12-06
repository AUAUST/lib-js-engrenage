## Design criteria

Judge a design by how well it meets these criteria, never by its size:

| Criterion    | Met when the design                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose      | Places each capability within the `purpose` or Compass of the repository, package, environment, namespace and domain receiving it                   |
| Ownership    | Gives each concern one owner placed by Project structure, and each contract one authoritative definition                                            |
| Contracts    | States each contract explicitly                                                                                                                     |
| Direction    | Depends only on lower layers and foundations, in no cycle between packages, namespaces or domains                                                   |
| Boundaries   | Reaches a package, namespace or domain from outside only through its public surface                                                                 |
| Roles        | Fits each module to its role's contract and effect level                                                                                            |
| Execution    | Keeps execution and each state's lifetime predictable                                                                                               |
| Simplicity   | Reads without explanation and holds no complexity its concerns do not need; several small pieces never hide a missing abstraction                   |
| Anticipation | Leaves the work's later items and known follow-ups a home: the layers, splits and relationships they need, settled before an item builds on them    |
| Tooling      | Keeps the project's lint, type and test coverage, extends configuration from its shared source, and leaves no code the work supersedes              |
| Basis        | Weighs statements by their author only to decide who may permit or control an action, or as a fact's source, as evidence (Precedence and conflicts) |

### Cost

Refines Decision protocol › Weighing a choice for code: a change's cost of reversal grows with each dependent one change cannot update under the repository's checks, another repository costing a breaking release and a migration there.

- **A part of a package's public contract your change makes meaningless or replaces, below `1.0.0`.** Before choosing, search each other repository you can reach, those the planning sheet registers included, for consumers depending on it; an absence you could not check is no finding. None found: remove it as a breaking change, never keeping it working beside its replacement or as a no-op, the removal counting as stated by your outcome. One found: weigh removing against keeping it by §Cost.
- **Code naming a former release's name, path, format or key only to move consumers off it.** Keep or add it only when cheap, contained and worth more maintained than a changelog migration note, which may ask a consumer's agent for a one-off script; when it would rest on guessing consumers' projects, write the note.

### New structure

Structure is what Project structure places code by, each member's `purpose` and public surface included. Weigh a design adding or changing structure against one placing its code in the existing structure by the criteria above and these merits:

- **Root.** Giving a concern the owner or abstraction it lacks beats patching each site the gap shows in.
- **Scope.** Code placed in a member whose `purpose` does not cover it leaks, whatever it saves now (§Leaks).
- **Compass.** Each new member's `purpose` falls within the Compass of every member holding it.

### Leaks

A capability outside its host's `purpose` or Compass:

- Weigh splitting it out now against leaving it, by each option's cost and what depends on it.
- A split not worth its cost yet: prepare it, grouping the capability in its own namespace reached only through its public surface, so a later move is mechanical.
